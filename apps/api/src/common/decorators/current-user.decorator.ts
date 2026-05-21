import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Role } from '@edupulse/shared';

export interface JwtPayload {
  sub: string;
  role: Role;
  centerId: string | null;
  email: string | null;
}

export const CurrentUser = createParamDecorator((data: keyof JwtPayload | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  const user: JwtPayload = request.user;
  return data ? user?.[data] : user;
});
