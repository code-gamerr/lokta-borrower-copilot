import { describe, it, expect } from 'vitest'
import { recommendProduct, fairRateBand, processingFeePct } from './products'
import type { Answers } from './types'

describe('products', () => {
  describe('recommendProduct', () => {
    it('recommends two-wheeler for vehicle purpose', () => {
      const answers: Answers = {
        purpose: 'Buy a scooter for delivery',
        amountWanted: 150000,
      }
      const { product } = recommendProduct(answers)
      expect(product).toBe('two_wheeler')
    })

    it('recommends LAP for business with collateral', () => {
      const answers: Answers = {
        purpose: 'Expand shop inventory',
        amountWanted: 1000000,
        collateralValue: 5000000,
        preferredProduct: 'unsure',
      }
      const { product } = recommendProduct(answers)
      expect(product).toBe('lap')
    })

    it('recommends business loan for business without collateral', () => {
      const answers: Answers = {
        purpose: 'Stock for shop',
        amountWanted: 500000,
        preferredProduct: 'unsure',
      }
      const { product } = recommendProduct(answers)
      expect(product).toBe('business')
    })

    it('recommends personal loan for wedding', () => {
      const answers: Answers = {
        purpose: 'Wedding expenses',
        amountWanted: 800000,
      }
      const { product } = recommendProduct(answers)
      expect(product).toBe('personal')
    })

    it('respects preferred product when explicitly set', () => {
      const answers: Answers = {
        purpose: 'General expenses',
        amountWanted: 300000,
        preferredProduct: 'gold',
      }
      const { product } = recommendProduct(answers)
      expect(product).toBe('gold')
    })

    it('recommends LAP when user prefers business but has collateral', () => {
      const answers: Answers = {
        purpose: 'Business expansion',
        amountWanted: 1500000,
        preferredProduct: 'business',
        collateralValue: 5000000,
      }
      const { product } = recommendProduct(answers)
      expect(product).toBe('lap')
    })
  })

  describe('fairRateBand', () => {
    it('returns prime rate band for high credit score personal loan', () => {
      const answers: Answers = {
        creditScoreKnown: true,
        creditScore: 780,
        incomeType: 'salaried',
      }
      const { band } = fairRateBand(answers, 'personal')
      expect(band.low).toBeLessThanOrEqual(12)
      expect(band.high).toBeGreaterThanOrEqual(band.low)
    })

    it('widens band for unknown credit score', () => {
      const answers: Answers = {
        creditScoreKnown: false,
        incomeType: 'salaried',
      }
      const { band } = fairRateBand(answers, 'personal')
      expect(band.high - band.low).toBeGreaterThanOrEqual(4)
    })

    it('returns lower rates for LAP than personal', () => {
      const answers: Answers = {
        creditScoreKnown: true,
        creditScore: 750,
        incomeType: 'salaried',
      }
      const personal = fairRateBand(answers, 'personal')
      const lap = fairRateBand(answers, 'lap')
      expect(lap.band.low).toBeLessThan(personal.band.low)
    })

    it('increases rate for bounced payments', () => {
      const answersClean: Answers = {
        creditScoreKnown: true,
        creditScore: 750,
        incomeType: 'salaried',
        bouncesLast12: 0,
      }
      const answersBounce: Answers = {
        ...answersClean,
        bouncesLast12: 1,
      }
      const cleanBand = fairRateBand(answersClean, 'personal')
      const bounceBand = fairRateBand(answersBounce, 'personal')
      expect(bounceBand.band.low).toBeGreaterThan(cleanBand.band.low)
      expect(bounceBand.band.high).toBeGreaterThan(cleanBand.band.high)
    })

    it('increases rate for high card utilization', () => {
      const answersLow: Answers = {
        creditScoreKnown: true,
        creditScore: 750,
        incomeType: 'salaried',
        cardUtilisationPct: 20,
      }
      const answersHigh: Answers = {
        ...answersLow,
        cardUtilisationPct: 80,
      }
      const lowBand = fairRateBand(answersLow, 'personal')
      const highBand = fairRateBand(answersHigh, 'personal')
      expect(highBand.band.high).toBeGreaterThan(lowBand.band.high)
    })

    it('gives small discount for long earning history', () => {
      const answersNew: Answers = {
        creditScoreKnown: true,
        creditScore: 750,
        incomeType: 'salaried',
        yearsEarning: 2,
      }
      const answersExperienced: Answers = {
        ...answersNew,
        yearsEarning: 10,
      }
      const newBand = fairRateBand(answersNew, 'personal')
      const expBand = fairRateBand(answersExperienced, 'personal')
      expect(expBand.band.low).toBeLessThanOrEqual(newBand.band.low)
    })

    it('increases rate for informal income on unsecured', () => {
      const answersSalaried: Answers = {
        creditScoreKnown: true,
        creditScore: 750,
        incomeType: 'salaried',
      }
      const answersInformal: Answers = {
        ...answersSalaried,
        incomeType: 'informal',
      }
      const salariedBand = fairRateBand(answersSalaried, 'personal')
      const informalBand = fairRateBand(answersInformal, 'personal')
      expect(informalBand.band.low).toBeGreaterThan(salariedBand.band.low)
    })

    it('returns lowest rates for gold loan', () => {
      const answers: Answers = {
        creditScoreKnown: false,
        incomeType: 'informal',
      }
      const { band } = fairRateBand(answers, 'gold')
      expect(band.low).toBeLessThanOrEqual(10)
      expect(band.high).toBeLessThanOrEqual(13)
    })
  })

  describe('processingFeePct', () => {
    it('returns correct processing fees for each product', () => {
      expect(processingFeePct('personal')).toBe(2)
      expect(processingFeePct('business')).toBe(2.5)
      expect(processingFeePct('lap')).toBe(1)
      expect(processingFeePct('home')).toBe(1)
      expect(processingFeePct('gold')).toBe(1)
      expect(processingFeePct('two_wheeler')).toBe(2)
    })
  })
})
