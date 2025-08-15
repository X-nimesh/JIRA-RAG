import { HttpException, HttpStatus } from '@nestjs/common';

export class RAGHttpException extends HttpException {
  constructor(message: string, status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR) {
    super(
      {
        statusCode: status,
        message,
        error: HttpStatus[status],
        timestamp: new Date().toISOString(),
      },
      status,
    );
  }
}

export class ValidationException extends RAGHttpException {
  constructor(message: string) {
    super(message, HttpStatus.BAD_REQUEST);
  }
}

export class NotFoundException extends RAGHttpException {
  constructor(message: string) {
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class UnauthorizedException extends RAGHttpException {
  constructor(message: string) {
    super(message, HttpStatus.UNAUTHORIZED);
  }
}
