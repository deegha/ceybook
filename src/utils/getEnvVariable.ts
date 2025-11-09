export function getEnvVariable(key: string, fallback: string) {
  const variable = process.env[key];

  if (!variable) {
    return fallback;
  }

  return variable;
}
