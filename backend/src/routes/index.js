import { Router } from 'express';
import { asyncHandler } from '../middleware/error.js';
import { authMiddleware } from '../middleware/auth.js';

import { register, login, me, updateProfile } from '../controllers/authController.js';
import { addTransaction, getTransactions, deleteTransaction } from '../controllers/transactionController.js';
import { linkBank, getBank, getKycStatus, submitKyc } from '../controllers/bankController.js';
import { sendMoney, requestMoney, getPayments } from '../controllers/paymentsController.js';
import { market, portfolio } from '../controllers/cryptoController.js';
import { getOverview } from '../controllers/overviewController.js';

const router = Router();

// Auth
router.post('/auth/register', asyncHandler(register));
router.post('/auth/login', asyncHandler(login));
router.get('/auth/me', authMiddleware, asyncHandler(me));
router.patch('/auth/profile', authMiddleware, asyncHandler(updateProfile));

// Dashboard overview
router.get('/overview', authMiddleware, asyncHandler(getOverview));

// Transactions
router.get('/transactions', authMiddleware, asyncHandler(getTransactions));
router.post('/transactions', authMiddleware, asyncHandler(addTransaction));
router.delete('/transactions/:id', authMiddleware, asyncHandler(deleteTransaction));

// Payments (demo)
router.get('/payments', authMiddleware, asyncHandler(getPayments));
router.post('/payments/send', authMiddleware, asyncHandler(sendMoney));
router.post('/payments/request', authMiddleware, asyncHandler(requestMoney));

// Bank + KYC (demo)
router.get('/bank', authMiddleware, asyncHandler(getBank));
router.post('/bank/link', authMiddleware, asyncHandler(linkBank));
router.get('/kyc', authMiddleware, asyncHandler(getKycStatus));
router.post('/kyc/submit', authMiddleware, asyncHandler(submitKyc));

// Crypto (public-friendly, still behind auth for portfolio)
router.get('/crypto/market', asyncHandler(market));
router.get('/crypto/portfolio', authMiddleware, asyncHandler(portfolio));

export default router;
