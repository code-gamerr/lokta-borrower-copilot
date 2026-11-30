import { describe, it, expect } from 'vitest'
import {
  emiFor,
  principalFromEmi,
  totalInterest,
  approxApr,
  inr,
  inrLakh,
  pct,
  clamp,
  roundTo,
  defaultTenure,
  tenureChoices,
  productLabel,
  isSecured,
  mustKeys,
} from './math'

describe('math utilities', () => {
  describe('emiFor', () => {
    it('calculates EMI correctly for standard loan', () => {
      const emi = emiFor(100000, 12, 12)
      expect(emi).toBeGreaterThan(8800)
      expect(emi).toBeLessThan(8900)
    })

    it('returns 0 for zero principal', () => {
      expect(emiFor(0, 12, 12)).toBe(0)
    })

    it('returns 0 for zero months', () => {
      expect(emiFor(100000, 12, 0)).toBe(0)
    })

    it('handles zero interest rate', () => {
      const emi = emiFor(120000, 0, 12)
      expect(emi).toBe(10000)
    })
  })

  describe('principalFromEmi', () => {
    it('calculates principal from EMI correctly', () => {
      const principal = principalFromEmi(8849, 12, 12)
      expect(principal).toBeGreaterThan(99000)
      expect(principal).toBeLessThan(101000)
    })

    it('returns 0 for zero EMI', () => {
      expect(principalFromEmi(0, 12, 12)).toBe(0)
    })

    it('returns 0 for zero months', () => {
      expect(principalFromEmi(10000, 12, 0)).toBe(0)
    })

    it('handles zero interest rate', () => {
      const principal = principalFromEmi(10000, 0, 12)
      expect(principal).toBe(120000)
    })
  })

  describe('totalInterest', () => {
    it('calculates total interest correctly', () => {
      const interest = totalInterest(100000, 12, 12)
      expect(interest).toBeGreaterThan(6000)
      expect(interest).toBeLessThan(7000)
    })

    it('returns negative of principal for zero interest', () => {
      expect(totalInterest(100000, 0, 12)).toBe(0)
    })
  })

  describe('approxApr', () => {
    it('calculates APR with fee correctly', () => {
      const apr = approxApr(12, 2, 4)
      expect(apr).toBe(12.5)
    })

    it('handles zero tenure', () => {
      const apr = approxApr(12, 2, 0)
      expect(apr).toBe(14)
    })
  })

  describe('formatting utilities', () => {
    it('formats INR correctly', () => {
      expect(inr(100000)).toBe('₹1,00,000')
      expect(inr(50000)).toBe('₹50,000')
      expect(inr(1234567)).toBe('₹12,34,567')
    })

    it('formats INR in lakhs', () => {
      expect(inrLakh(500000)).toBe('₹5.0L')
      expect(inrLakh(1000000)).toBe('₹10L')
      expect(inrLakh(50000)).toBe('₹50,000')
    })

    it('formats percentage correctly', () => {
      expect(pct(12.5)).toBe('12.5%')
      expect(pct(12.567, 2)).toBe('12.57%')
      expect(pct(12.567, 0)).toBe('13%')
    })
  })

  describe('utility functions', () => {
    it('clamps values correctly', () => {
      expect(clamp(5, 0, 10)).toBe(5)
      expect(clamp(-5, 0, 10)).toBe(0)
      expect(clamp(15, 0, 10)).toBe(10)
    })

    it('rounds to step correctly', () => {
      expect(roundTo(12345, 1000)).toBe(12000)
      expect(roundTo(15678, 1000)).toBe(16000)
      expect(roundTo(1234, 100)).toBe(1200)
    })
  })

  describe('product utilities', () => {
    it('returns correct default tenures', () => {
      expect(defaultTenure('personal')).toBe(48)
      expect(defaultTenure('home')).toBe(240)
      expect(defaultTenure('gold')).toBe(24)
      expect(defaultTenure('two_wheeler')).toBe(36)
      expect(defaultTenure('business')).toBe(48)
      expect(defaultTenure('lap')).toBe(120)
    })

    it('returns tenure choices for each product', () => {
      expect(tenureChoices('personal')).toEqual([24, 36, 48, 60])
      expect(tenureChoices('home')).toEqual([120, 180, 240, 300])
      expect(tenureChoices('gold')).toEqual([12, 24, 36])
    })

    it('returns correct product labels', () => {
      expect(productLabel('personal')).toBe('Personal loan')
      expect(productLabel('lap')).toBe('Loan against property (LAP)')
      expect(productLabel('gold')).toBe('Gold loan')
    })

    it('identifies secured products correctly', () => {
      expect(isSecured('lap')).toBe(true)
      expect(isSecured('gold')).toBe(true)
      expect(isSecured('home')).toBe(true)
      expect(isSecured('personal')).toBe(false)
      expect(isSecured('business')).toBe(false)
      expect(isSecured('two_wheeler')).toBe(false)
    })

    it('returns correct must-have keys', () => {
      const keys = mustKeys()
      expect(keys).toContain('purpose')
      expect(keys).toContain('amountWanted')
      expect(keys).toContain('netMonthlyIncome')
      expect(keys).toContain('incomeType')
      expect(keys).toContain('creditScoreKnown')
      expect(keys.length).toBe(8)
    })
  })
})
