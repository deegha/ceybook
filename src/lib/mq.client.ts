import * as amqp from 'amqplib';

const RABBITMQ_URL = 'amqp://guest:guest@localhost:5672';

export class RabbitMQClient {
  private static instance: RabbitMQClient; // Initialize to null to safely reflect the initial state
  private connection: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;

  private constructor() {}

  public static getInstance(): RabbitMQClient {
    if (!RabbitMQClient.instance) {
      RabbitMQClient.instance = new RabbitMQClient();
    }
    return RabbitMQClient.instance;
  }

  public async connect(): Promise<void> {
    // Check both connection and channel for a stable state
    if (this.connection && this.channel) {
      console.log('Already connected and channel exists. Skipping connection.');
      return;
    }

    try {
      this.connection = await amqp.connect(RABBITMQ_URL);

      this.channel = await this.connection.createChannel();
      console.log('✅ Connected to RabbitMQ and Channel created.'); // Setup error listeners

      this.connection.on('error', (err) => {
        console.error('RabbitMQ Connection Error:', err);
      });
      this.channel.on('error', (err) => {
        console.error('RabbitMQ Channel Error:', err);
      });
    } catch (error) {
      // IMPORTANT: Resetting state on failure
      this.connection = null;
      this.channel = null;
      console.error('❌ Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  public async publish(queue: string, message: any): Promise<boolean> {
    if (!this.channel) {
      await this.connect();
    } // We must ensure the channel is valid after connect() call

    if (!this.channel) {
      console.error('[Producer] Cannot publish: Channel failed to initialize.');
      return false;
    }

    await this.channel.assertQueue(queue, { durable: true });

    const buffer = Buffer.from(JSON.stringify(message));

    const published = this.channel.sendToQueue(queue, buffer, {
      persistent: true,
    });

    if (published) {
      console.log(`[Producer] Sent message to queue '${queue}'`);
    } else {
      // The queue is full or connection is slow. handle backpressure.
      console.log(`[Producer] Failed to send message to queue '${queue}'.`);
    }
    return published;
  }

  public async consume(
    queue: string,
    onMessageCallback: (msg: any) => Promise<void>,
  ): Promise<void> {
    if (!this.channel) {
      await this.connect();
    } // We must ensure the channel is valid after connect() call

    if (!this.channel) {
      console.error('[Consumer] Cannot consume: Channel failed to initialize.');
      return;
    }

    await this.channel.assertQueue(queue, { durable: true });

    this.channel.prefetch(1);

    console.log(`[*] Waiting for messages in '${queue}'. To exit press CTRL+C`);

    this.channel.consume(queue, async (msg: ConsumeMessage | null) => {
      if (msg) {
        try {
          const content = JSON.parse(msg.content.toString());
          console.log(`[Consumer] Received:`, content);

          await onMessageCallback(content);

          this.channel!.ack(msg); // Use ! for the local scope check
        } catch (error) {
          console.error('[Consumer] Error processing message:', error); // Requeue: true, Multiple: false
          this.channel!.nack(msg, false, true);
        }
      }
    });
  }

  public async close(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
      this.connection = null;
      this.channel = null;
      console.log('Connection closed.');
    }
  }
}

export const rabbitClient = RabbitMQClient.getInstance();
