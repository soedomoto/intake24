import type { JWTPayload } from 'jose';
import { SignJWT } from 'jose';
import type { SignPayload, Subject } from '@intake24/common/security/jwt';
import { createAmrMethod } from '@intake24/common/security/jwt';
import type { FrontEnd } from '@intake24/common/types';
import type {
  AliasLoginRequest,
  SurveyAuthResponse,
  SyncSystemPermissionResponse,
  SyncSystemSurveyResponse,
  SyncSystemUserPasswordResponse,
  SyncSystemUserResponse,
  SyncSystemUserSurveyAliasResponse,
  TokenLoginRequest,
} from '@intake24/common/types/http';
import { randomString } from '@intake24/common/util/strings';
import { sqliteQuery } from './sw.service';
import { tsRestClient } from './ts-rest.service';

export function encodeBase64(object: any): string {
  const jsonString = JSON.stringify(object);
  return globalThis.btoa(jsonString);
}

async function sign(payload: object, secret: string, options: Record<string, any> = {}): Promise<string> {
  const jwtid = randomString(64);
  const issuer = 'intake24';

  const secretKey = new TextEncoder().encode(secret);

  let jwtBuilder = new SignJWT(payload as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setJti(jwtid)
    .setIssuer(issuer);

  if (options.audience) {
    jwtBuilder = jwtBuilder.setAudience(options.audience);
  }

  if (options.expiresIn) {
    jwtBuilder = jwtBuilder.setExpirationTime(options.expiresIn);
  }

  if (options.subject) {
    jwtBuilder = jwtBuilder.setSubject(options.subject);
  }

  return jwtBuilder.sign(secretKey);
}

async function signAccessToken(payload: SignPayload, frontEnd: FrontEnd, options: Record<string, any> = {}): Promise<string> {
  const {
    secret,
    survey: {
      access: { lifetime, audience },
    },
  } = { secret: 'secret-dev', survey: { access: { lifetime: '15m', audience: ['survey', 'access'] } } };

  if (!secret)
    throw new Error('No access token secret defined.');

  return sign(payload, secret, { audience, expiresIn: lifetime, ...options });
}

async function signRefreshToken(payload: SignPayload, frontEnd: FrontEnd, options: Record<string, any> = {}): Promise<string> {
  const { secret, lifetime, audience } = { audience: ['survey', 'refresh'], secret: 'secret-dev', lifetime: '1d' };

  if (!secret)
    throw new Error('No refresh token secret defined.');

  return sign(payload, secret, { audience, expiresIn: lifetime, ...options });
}

// eslint-disable-next-line unused-imports/no-unused-vars
async function jwtRotationStore(token: string, userId: string): Promise<any> {
  // Handle later
  return {};

  // const decoded = jwtDecode(token);
  // const { jti: id, exp } = decoded;

  // return RefreshToken.create({
  //   id,
  //   userId,
  //   revoked: false,
  //   expiresAt: new Date(exp * 1000),
  // });
}

export default {
  async login(request: AliasLoginRequest): Promise<SurveyAuthResponse> {
    try {
      const { status, body } = await tsRestClient.authentication.aliasLogin({
        body: request,
      });

      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to login with alias');
  },

  async token(request: TokenLoginRequest): Promise<SurveyAuthResponse> {
    try {
      const { status, body } = await tsRestClient.authentication.tokenLogin({
        body: request,
      });

      if (status === 200) {
        return body! as SurveyAuthResponse;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      try {
        // When API-call is unsuccessful, fallback to SQLite
        const { token } = request;

        console.log('Attempting token login with token:', token);

        const [user] = await sqliteQuery<SyncSystemUserResponse & {
          aliases: SyncSystemUserSurveyAliasResponse & { survey: SyncSystemSurveyResponse };
          password: SyncSystemUserPasswordResponse;
          permissions: SyncSystemPermissionResponse;
        }>(
          `SELECT "User"."id", "User"."name", "User"."email", "User"."phone", "User"."simple_name" AS "simpleName",
              "User"."multi_factor_authentication" AS "multiFactorAuthentication", "User"."email_notifications" AS "emailNotifications",
              "User"."sms_notifications" AS "smsNotifications", "User"."verified_at" AS "verifiedAt", "User"."disabled_at" AS "disabledAt",
              "User"."version", "User"."updated_at" AS "updatedAt", "User"."created_at" AS "createdAt", "aliases"."id" AS "aliases.id",
              "aliases"."user_id" AS "aliases.userId", "aliases"."survey_id" AS "aliases.surveyId", "aliases"."username" AS "aliases.username",
              "aliases"."url_auth_token" AS "aliases.urlAuthToken", "aliases"."version" AS "aliases.version",
              "aliases"."updated_at" AS "aliases.updatedAt", "aliases"."created_at" AS "aliases.createdAt",
              "aliases->survey"."id" AS "aliases.survey.id", "aliases->survey"."auth_captcha" AS "aliases.survey.authCaptcha",
              "aliases->survey"."slug" AS "aliases.survey.slug", "password"."user_id" AS "password.userId", "password"."password_hash" AS "password.passwordHash",
              "password"."password_salt" AS "password.passwordSalt", "password"."password_hasher" AS "password.passwordHasher",
              "password"."version" AS "password.version", "password"."updated_at" AS "password.updatedAt", "permissions"."id" AS "permissions.id",
              "permissions"."name" AS "permissions.name" FROM "system_users" AS "User"
            INNER JOIN "system_user_survey_aliases" AS "aliases" ON "User"."id" = "aliases"."user_id" AND "aliases"."url_auth_token" = ?
            INNER JOIN "system_surveys" AS "aliases->survey" ON "aliases"."survey_id" = "aliases->survey"."id"
            LEFT OUTER JOIN "system_user_passwords" AS "password" ON "User"."id" = "password"."user_id"
            LEFT OUTER JOIN (
              "system_permission_user" AS "permissions->PermissionUser"
              INNER JOIN "system_permissions" AS "permissions" ON "permissions"."id" = "permissions->PermissionUser"."permission_id"
            ) ON "User"."id" = "permissions->PermissionUser"."user_id"
            LIMIT 1`,
          [token],
        );

        const subject: Subject = { provider: 'URLToken', providerKey: token };
        const frontEnd = 'survey';
        const survey = user?.aliases?.survey;

        /** These line happened at API */
        // if (!user) {
        //   await signInService.log({ ...signInAttempt, message: 'Credentials not found in database.' });
        //   throw new UnauthorizedError('Provided credentials do not match our records.');
        // }

        // if (user.isDisabled()) {
        //   await signInService.log({ ...signInAttempt, message: 'Account is disabled.' });
        //   throw new UnauthorizedError('Account is disabled.');
        // }

        // if (subject.provider !== 'URLToken' && !(await verifyPassword(password, user.password))) {
        //   await signInService.log({ ...signInAttempt, message: 'Credentials do not match.' });
        //   throw new UnauthorizedError('Provided credentials do not match our records.');
        // }

        const { id: userId, verifiedAt } = user;
        const surveyId = survey?.slug;
        const permissions = [user.permissions?.name || ''];

        /** These line happened at API */
        // if (frontEnd === 'survey') {
        //   if (!surveyId || authCaptcha === undefined) {
        //     await signInService.log({
        //       ...signInAttempt,
        //       message: 'Invalid survey for provided credentials.',
        //     });
        //     throw new UnauthorizedError('Provided credentials do not match our records.');
        //   }

        //   if (!permissions?.includes(surveyRespondent(surveyId)))
        //     throw new UnauthorizedError('Provided credentials do not match our records.');

        //   if (authCaptcha) {
        //     try {
        //       if (typeof captcha === 'undefined')
        //         // @ts-expect-error fix type
        //         return { surveyId, provider: 'captcha' };
        //       else await captchaCheck(captcha, servicesConfig.captcha);
        //     }
        //     catch {
        //       throw new UnauthorizedError('Invalid CAPTCHA challenge.');
        //     }
        //   }
        // }

        const payload = { surveyId, userId, verified: !!verifiedAt, permissions };
        const options = { subject: encodeBase64(subject) };
        const { verified, ...refreshPayload } = payload;

        const aal = 'aal1';
        const amr = [createAmrMethod('pwd')];

        const [accessToken, refreshToken] = await Promise.all([
          signAccessToken({ aal, amr, ...payload }, frontEnd, options),
          signRefreshToken({ aal, amr, ...refreshPayload }, frontEnd, options),
        ]);

        await jwtRotationStore(refreshToken, payload.userId);

        return { accessToken };
      }
      catch (err) {
        console.error('Error occurred while signing tokens:', err);
        throw err;
      }
    }

    throw new Error('Failed to login with token');
  },

  async refresh(): Promise<string> {
    try {
      const { status, body } = await tsRestClient.authentication.refresh();

      if (status === 200) {
        return body!.accessToken;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to refresh token');
  },

  async logout(): Promise<void> {
    try {
      await tsRestClient.authentication.logout();
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined;
    }
  },
};
