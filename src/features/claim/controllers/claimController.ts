import { Response } from 'express';
import { AuthRequest } from '../../auth/middleware/authMiddleware';
import { processClaim, getClaimStatus } from '../services/claimService';

export const submitNewClaim = async (req: AuthRequest, res: Response) => {
  try {
    const { member_id, provider_id, diagnosis_code, procedure_code, claim_amount } = req.body;

    if (!member_id || !provider_id || !diagnosis_code || !procedure_code || !claim_amount) {
      return res.status(400).json({ error: 'Missing required claim fields' });
    }

    const actor_id = req.user.actor_account_id;
    const principal_id = req.user.principal_account_id;

    if (provider_id !== principal_id) {
      return res.status(403).json({ 
        error: 'Forbidden: You are not authorized to submit claims for this provider' 
      });
    }

    const result = await processClaim({
      member_id,
      provider_id,
      diagnosis_code,
      procedure_code,
      claim_amount
    }, actor_id);

    res.status(201).json(result);

  } catch (error) {
    console.error('Error submitting claim:', error);
    res.status(500).json({ error: 'Internal server error processing claim' });
  }
};

export const fetchClaimStatus = async (req: AuthRequest, res: Response) => {
  try {
    const claimId = req.params.id;

    
    if (typeof claimId !== 'string') {
      return res.status(400).json({ error: 'Invalid claim ID format' });
    }


    const result = await getClaimStatus(claimId);

    if (!result) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching claim:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};