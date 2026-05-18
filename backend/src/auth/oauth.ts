import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { db } from '../db/connection';
import { User } from '../types';

export function setupOAuth() {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID || '',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          const displayName = profile.displayName || profile.name?.givenName || 'User';
          const avatarUrl = profile.photos?.[0]?.value;

          let user = await db<User>('users')
            .where({
              provider: 'google',
              provider_user_id: profile.id,
            })
            .first();

          if (!user) {
            const inserted = await db<User>('users').insert({
              provider: 'google',
              provider_user_id: profile.id,
              email,
              display_name: displayName,
              avatar_url: avatarUrl,
            });
            user = inserted[0];
          }

          done(null, user);
        } catch (error) {
          done(error);
        }
      }
    )
  );

  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID || '',
        clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
        callbackURL: process.env.GITHUB_CALLBACK_URL || '',
        userAgent: 'todo-app',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          const displayName = profile.displayName || profile.username || 'User';
          const avatarUrl = profile.photos?.[0]?.value;

          let user = await db<User>('users')
            .where({
              provider: 'github',
              provider_user_id: profile.id.toString(),
            })
            .first();

          if (!user) {
            const inserted = await db<User>('users').insert({
              provider: 'github',
              provider_user_id: profile.id.toString(),
              email,
              display_name: displayName,
              avatar_url: avatarUrl,
            });
            user = inserted[0];
          }

          done(null, user);
        } catch (error) {
          done(error);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await db<User>('users').where({ id }).first();
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}
