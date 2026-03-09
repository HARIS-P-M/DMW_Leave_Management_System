import { verifyToken } from '../utils/jwt.js';
import Employee from '../models/Employee.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      console.log('Token received in auth middleware');
      
      const decoded = verifyToken(token);

      if (!decoded) {
        console.error('Token verification failed');
        return res.status(401).json({ message: 'Not authorized, token failed' });
      }

      console.log('Token verified for user ID:', decoded.id);

      req.user = await Employee.findById(decoded.id).select('-password');

      if (!req.user) {
        console.error('User not found for ID:', decoded.id);
        return res.status(401).json({ message: 'User not found' });
      }

      console.log('Auth successful for user:', req.user.email);
      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    console.error('No authorization header or invalid format');
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

export const hrOnly = (req, res, next) => {
  if (req.user && req.user.role === 'hr') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. HR only.' });
  }
};
