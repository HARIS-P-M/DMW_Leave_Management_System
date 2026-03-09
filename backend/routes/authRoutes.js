import express from 'express';
<<<<<<< HEAD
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
=======
import { signup, login, getProfile } from '../controllers/authController.js';
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
import { protect } from '../middleware/auth.js';

const router = express.Router();

<<<<<<< HEAD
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
=======
router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', protect, getProfile);
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19

export default router;
