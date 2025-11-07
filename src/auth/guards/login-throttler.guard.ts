import { ExecutionContext, Injectable } from "@nestjs/common";
import { ThrottlerException, ThrottlerGuard, ThrottlerLimitDetail } from "@nestjs/throttler";

// custom throttler guard for login route
@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard{

    protected async getTracker(req: Record<string, any>): Promise<string> {
        const email = req.body?.email || 'anonymous';
        return `login-${email}`;
    }

    // set custom limit
    protected getLimit(): Promise<number> {
        return Promise.resolve(5); // allow 5 requests
    }

    // time window 
    protected getTTL(): Promise<number> {
        return Promise.resolve(6000); // per 60 seconds
    }

    protected async throwThrottlingException(): Promise<void> {
        throw new ThrottlerException('Too many login attempts. Please try again later.');
    }
}