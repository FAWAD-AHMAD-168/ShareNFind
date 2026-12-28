export type ApiErrorItem = {
  field?: string;
  message?: string;
  code?: string;
  retryAfterSeconds?: number;
  attemptsLeft?: number;
};

export type ApiErrorResponse = {
  statusCode: number;
  data: null;
  message: string;
  success: false;
  errors: ApiErrorItem[];
};
