export class ResponseError extends Error {
  constructor(
    public status: number,
    public message: string,
    public errors?: Record<string, string>,
  ) {
    super(message);
  }
}
