import { CompanyInfo, FitAssessment } from '../types';

// Criteria for a good fit:
// - 15-200 employees
// - SaaS, Recruiting, or Payments industry
// - $1M+ ARR

export function assessCompanyFit(companyInfo: CompanyInfo): FitAssessment {
  const reasons: string[] = [];
  let score = 0;
  let maxScore = 3;

  // Check employee count (15-200)
  if (companyInfo.employeeCount) {
    if (companyInfo.employeeCount >= 15 && companyInfo.employeeCount <= 200) {
      score++;
      reasons.push(`✓ Employee count (${companyInfo.employeeCount}) is within target range (15-200)`);
    } else if (companyInfo.employeeCount < 15) {
      reasons.push(`✗ Company is too small (${companyInfo.employeeCount} employees, need 15+)`);
    } else {
      reasons.push(`✗ Company is too large (${companyInfo.employeeCount} employees, need 15-200)`);
    }
  } else {
    reasons.push(`⚠ Employee count unknown`);
    maxScore--;
  }

  // Check industry (SaaS, Recruiting, Payments)
  if (companyInfo.industry) {
    const targetIndustries = ['saas', 'software', 'recruiting', 'recruitment', 'payments', 'fintech', 'hr tech'];
    const industryLower = companyInfo.industry.toLowerCase();

    const isTargetIndustry = targetIndustries.some(target =>
      industryLower.includes(target)
    );

    if (isTargetIndustry) {
      score++;
      reasons.push(`✓ Industry (${companyInfo.industry}) matches target sectors`);
    } else {
      reasons.push(`✗ Industry (${companyInfo.industry}) doesn't match SaaS/Recruiting/Payments`);
    }
  } else {
    reasons.push(`⚠ Industry unknown`);
    maxScore--;
  }

  // Check ARR ($1M+)
  if (companyInfo.estimatedARR) {
    if (companyInfo.estimatedARR >= 1000000) {
      score++;
      reasons.push(`✓ ARR ($${(companyInfo.estimatedARR / 1000000).toFixed(1)}M) meets $1M+ threshold`);
    } else {
      reasons.push(`✗ ARR ($${(companyInfo.estimatedARR / 1000000).toFixed(1)}M) is below $1M threshold`);
    }
  } else {
    reasons.push(`⚠ ARR unknown`);
    maxScore--;
  }

  // Calculate final score and fit determination
  const percentageScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const isFit = score === maxScore && maxScore >= 2; // Need all available criteria met, minimum 2 criteria

  return {
    isFit,
    score: percentageScore,
    reasons,
    companyInfo
  };
}
