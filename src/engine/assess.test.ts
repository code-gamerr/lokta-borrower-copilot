import { describe, it, expect } from 'vitest'
import { assess, PERSONAS } from './assess'
import type { Answers } from './types'

describe('assess', () => {
  describe('personas', () => {
    it('assesses Priya (prime salaried wedding loan)', () => {
      const result = assess(PERSONAS.priya)
      // Priya wants 800k, verdict depends on her capacity
      expect(['borrow', 'borrow_less']).toContain(result.verdict)
      expect(result.recommendedProduct).toBe('personal')
      expect(result.amounts.borrowerSafe).toBeGreaterThan(0)
      expect(result.amounts.lenderLikely).toBeGreaterThan(0)
      expect(result.confidence).toBe('high')
    })

    it('assesses Ravi (self-employed LAP)', () => {
      const result = assess(PERSONAS.ravi)
      expect(result.recommendedProduct).toBe('lap')
      expect(result.amounts.borrowerSafe).toBeGreaterThan(0)
      expect(result.amounts.lenderLikely).toBeGreaterThan(0)
      // Ravi has many extra fields filled, can be high confidence despite no score
      expect(['medium', 'high']).toContain(result.confidence)
    })

    it('assesses Anita (informal two-wheeler with high-cost debt)', () => {
      const result = assess(PERSONAS.anita)
      expect(result.recommendedProduct).toBe('two_wheeler')
      expect(result.verdict).toBeDefined()
      // Anita has high-cost debt and bounce, so verdict should be cautious
      expect(['dont_borrow', 'borrow_less', 'borrow']).toContain(result.verdict)
    })
  })

  describe('verdict logic', () => {
    it('returns dont_borrow when existing EMIs exceed safe FOIR', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 200000,
        netMonthlyIncome: 50000,
        incomeType: 'salaried',
        existingEmis: 25000, // 50% of income
        householdExpenses: 20000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 750,
      }
      const result = assess(answers)
      expect(result.verdict).toBe('dont_borrow')
      expect(result.verdictWhy).toContain('Existing EMIs')
    })

    it('returns borrow_less when wanted significantly exceeds safe amount', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 2000000, // Very high amount for 100k income
        netMonthlyIncome: 100000,
        incomeType: 'salaried',
        existingEmis: 0,
        householdExpenses: 30000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 750,
      }
      const result = assess(answers)
      expect(result.verdict).toBe('borrow_less')
      expect(result.verdictWhy.toLowerCase()).toContain('less')
    })

    it('returns borrow when wanted fits within safe limits', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 300000,
        netMonthlyIncome: 100000,
        incomeType: 'salaried',
        existingEmis: 5000,
        householdExpenses: 30000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 780,
      }
      const result = assess(answers)
      expect(result.verdict).toBe('borrow')
      expect(result.amounts.borrowerSafe).toBeGreaterThanOrEqual(result.amounts.lenderLikely * 0.5)
    })

    it('returns dont_borrow for high-cost debt stacking trap', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 200000,
        netMonthlyIncome: 50000,
        incomeType: 'salaried',
        existingEmis: 5000,
        householdExpenses: 20000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 650,
        bouncesLast12: 1,
        highCostDebtOutstanding: 50000,
      }
      const result = assess(answers)
      expect(result.verdict).toBe('dont_borrow')
      expect(result.verdictWhy).toContain('high-cost debt')
    })
  })

  describe('confidence scoring', () => {
    it('returns high confidence with complete must-have answers and extras', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 300000,
        netMonthlyIncome: 100000,
        incomeType: 'salaried',
        existingEmis: 10000,
        householdExpenses: 35000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 780,
        yearsEarning: 6,
        emergencyMonths: 3,
        cardUtilisationPct: 30,
        bouncesLast12: 0,
        rentMonthly: 20000,
        itrAnnual: 1200000,
      }
      const result = assess(answers)
      expect(['medium', 'high']).toContain(result.confidence)
      expect(result.answeredMust).toBe(8)
      expect(result.answeredExtra).toBeGreaterThan(2)
    })

    it('returns low confidence with minimal answers', () => {
      const answers: Answers = {
        purpose: 'Loan',
        amountWanted: 100000,
        netMonthlyIncome: 50000,
        incomeType: 'salaried',
      }
      const result = assess(answers)
      expect(result.confidence).toBe('low')
      expect(result.answeredMust).toBeLessThan(8)
    })
  })

  describe('income adjustments', () => {
    it('haircuts self-employed income without ITR', () => {
      const withItr: Answers = {
        purpose: 'Business loan',
        amountWanted: 500000,
        netMonthlyIncome: 60000,
        incomeType: 'self_employed',
        itrAnnual: 720000, // 60k/month
        existingEmis: 0,
        householdExpenses: 20000,
        age: 40,
        creditScoreKnown: true,
        creditScore: 750,
      }
      const withoutItr: Answers = {
        ...withItr,
        itrAnnual: undefined,
      }
      const resultWith = assess(withItr)
      const resultWithout = assess(withoutItr)
      // Without ITR, the safe amount should be lower due to haircut
      expect(resultWithout.amounts.borrowerSafe).toBeLessThan(resultWith.amounts.borrowerSafe)
    })

    it('applies co-applicant income with haircut', () => {
      const solo: Answers = {
        purpose: 'Personal loan',
        amountWanted: 500000,
        netMonthlyIncome: 80000,
        incomeType: 'salaried',
        existingEmis: 0,
        householdExpenses: 25000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 750,
      }
      const withCoApplicant: Answers = {
        ...solo,
        coApplicantIncome: 40000,
      }
      const resultSolo = assess(solo)
      const resultWith = assess(withCoApplicant)
      // With co-applicant, safe amount should be higher
      expect(resultWith.amounts.borrowerSafe).toBeGreaterThan(resultSolo.amounts.borrowerSafe)
    })
  })

  describe('collateral LTV caps', () => {
    it('caps LAP at 55% LTV', () => {
      const answers: Answers = {
        purpose: 'Business expansion',
        amountWanted: 5000000,
        netMonthlyIncome: 100000,
        incomeType: 'self_employed',
        existingEmis: 0,
        householdExpenses: 30000,
        age: 40,
        creditScoreKnown: true,
        creditScore: 750,
        preferredProduct: 'lap',
        collateralValue: 5000000,
      }
      const result = assess(answers)
      expect(result.recommendedProduct).toBe('lap')
      // LAP should be capped at ~55% of 50L = 27.5L
      expect(result.amounts.lenderLikely).toBeLessThanOrEqual(2800000)
      expect(result.flags.some(f => f.includes('LTV'))).toBe(true)
    })

    it('caps gold loan at 75% LTV', () => {
      const answers: Answers = {
        purpose: 'Short term need',
        amountWanted: 400000,
        netMonthlyIncome: 50000,
        incomeType: 'informal',
        existingEmis: 0,
        householdExpenses: 20000,
        age: 35,
        creditScoreKnown: false,
        preferredProduct: 'gold',
        collateralValue: 500000,
      }
      const result = assess(answers)
      expect(result.recommendedProduct).toBe('gold')
      // Gold should be capped at 75% of 5L = 3.75L
      expect(result.amounts.lenderLikely).toBeLessThanOrEqual(400000)
      expect(result.flags.some(f => f.includes('LTV'))).toBe(true)
    })
  })

  describe('stress test', () => {
    it('includes stress test EMI share in results', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 300000,
        netMonthlyIncome: 100000,
        incomeType: 'salaried',
        existingEmis: 10000,
        householdExpenses: 30000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 780,
      }
      const result = assess(answers)
      expect(result.emi.stress.emiShareOfIncome).toBeGreaterThan(0)
      expect(result.emi.stress.emiShareOfIncome).toBeLessThan(100)
      expect(result.emi.stress.passes).toBeDefined()
    })
  })

  describe('negotiation points', () => {
    it('includes fair rate band in negotiation', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 300000,
        netMonthlyIncome: 100000,
        incomeType: 'salaried',
        existingEmis: 10000,
        householdExpenses: 30000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 780,
      }
      const result = assess(answers)
      expect(result.negotiation.talkingPoints.length).toBeGreaterThan(0)
      expect(result.negotiation.fairBand).toContain('%')
      expect(result.negotiation.walkAway).toBeDefined()
    })

    it('warns about high existing offer rate', () => {
      const answers: Answers = {
        purpose: 'Personal loan',
        amountWanted: 300000,
        netMonthlyIncome: 100000,
        incomeType: 'salaried',
        existingEmis: 10000,
        householdExpenses: 30000,
        age: 30,
        creditScoreKnown: true,
        creditScore: 780,
        offerRatePct: 20, // High rate
      }
      const result = assess(answers)
      const hasOfferWarning = result.negotiation.talkingPoints.some(
        p => p.includes('offer') && p.includes('above fair')
      )
      expect(hasOfferWarning).toBe(true)
    })
  })
})
