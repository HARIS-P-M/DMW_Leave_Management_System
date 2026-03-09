import express from 'express';
import passport from 'passport';
import { 
  signup, 
  login, 
  getProfile, 
  forgotPassword, 
  resetPassword,
  googleAuthCallback,
  googleAuthFailure,
  completeOAuthProfile 
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Local authentication routes
router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.post('/complete-profile', protect, completeOAuthProfile);

// Password reset routes
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resetToken', resetPassword);

// Google OAuth routes
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { 
    failureRedirect: '/api/auth/google/failure',
    session: false 
  }),
  googleAuthCallback
);

router.get('/google/failure', googleAuthFailure);

export default router;
