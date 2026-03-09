import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import Employee from '../models/Employee.js';

export const configurePassport = () => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
        scope: ['profile', 'email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists with this Google ID
          let employee = await Employee.findOne({ googleId: profile.id });

          if (employee) {
            return done(null, employee);
          }

          // Check if user exists with this email (from local signup)
          employee = await Employee.findOne({ email: profile.emails[0].value });

          if (employee) {
            // Link Google account to existing employee
            employee.googleId = profile.id;
            employee.authProvider = 'google';
            await employee.save();
            return done(null, employee);
          }

          // Create new employee from Google profile
          const newEmployee = await Employee.create({
            employeeId: `TEMP${Date.now()}`, // Temporary ID until user completes profile
            name: profile.displayName,
            email: profile.emails[0].value,
            password: Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8), // Random password
            department: 'Pending',
            designation: 'Pending',
            phoneNumber: '0000000000',
            joiningDate: new Date(),
            googleId: profile.id,
            authProvider: 'google',
            role: 'employee',
            profileCompleted: false, // Mark profile as incomplete
          });

          done(null, newEmployee);
        } catch (error) {
          console.error('Google OAuth error:', error);
          done(error, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await Employee.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};
