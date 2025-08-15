import { Injectable } from '@nestjs/common';
import { ValidationException } from '../exception/http.exception';

@Injectable()
export class ValidationService {
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validateUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  validateTicketKey(ticketKey: string): boolean {
    const ticketRegex = /^[A-Z]+-\d+$/;
    return ticketRegex.test(ticketKey);
  }

  validateLimit(limit: number): boolean {
    return limit >= 1 && limit <= 20;
  }

  validateQuestion(question: string): boolean {
    return Boolean(question && question.trim().length > 0);
  }

  validateAll(data: any): void {
    if (data.question && !this.validateQuestion(data.question)) {
      throw new ValidationException('Question cannot be empty');
    }

    if (data.limit && !this.validateLimit(data.limit)) {
      throw new ValidationException('Limit must be between 1 and 20');
    }

    if (data.ticketId && !this.validateTicketKey(data.ticketId)) {
      throw new ValidationException('Invalid ticket key format (e.g., PROJ-123)');
    }
  }
}
