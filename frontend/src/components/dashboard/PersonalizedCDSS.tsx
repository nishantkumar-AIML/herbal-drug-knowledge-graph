import React, { useState } from 'react';
import type { KGData, CDSSResult } from '../../types/kg';
import { UserCheck, ShieldAlert, Activity, AlertOctagon, CheckCircle2, FileText, Stethoscope } from 'lucide-react';

interface PersonalizedCDSSProps {
  data: KGData;
}

export const PersonalizedCDSS: React.FC<PersonalizedCDSSProps> = ({ data }) => {
  const [age, setAge] = useState<number>(68);
  const [weight, setWeight] = useState<number>(72);
  const [gender, setGender] = useState<string>('Male');
  const [liverDisease, setLiverDisease] = useState<boolean>(true);
  const [kidneyDisease, setKidneyDisease] = useState<boolean>(false);
  const [pregnancy, setPregnancy] = useState<boolean>(false);

  const [selectedHerb, setSelectedHerb] = useState<string>('Neem');
  const [selectedDrug, setSelectedDrug] = useState<string>('Warfarin');

  const [result, setResult] = useState<CDSSResult | null>({
    riskPercent: 92,
    riskLevel: 'Critical High Risk',
    actionableRecommendation: 'AVOID COMBINATION / CONTRAINDICATED',
    color: 'rose',
    reasons: [
      'Hepatic Impairment / Liver Disease (compromised CYP450 microsomal enzyme metabolism).',
      'Geriatric Patient (Age 68: reduced organ reserve and altered pharmacokinetics).',
      'Documented High Risk Interaction: Neem + Warfarin (Competitive CYP3A4 & CYP2C9 inhibition).'
    ],
    patientSummary: '68 y/o Male | Liver: Yes | Kidney: No | Pregnant: No',
    regimen: 'Herb: Neem | Drug: Warfarin'
  });

  const handleEvaluateCDSS = (e: React.FormEvent) => {
    e.preventDefault();

    let score = 45;
    const reasons: string[] = [];

    // Pair lookup
    const match = data.interactions.find(
      (i) => i.herb.toLowerCase() === selectedHerb.toLowerCase() && i.drugs.some((d) => d.toLowerCase().includes(selectedDrug.toLowerCase()))
    );

    if (match) {
      if (match.severity === 'High') score += 35;
      else score += 20;
      reasons.push(`Documented ${match.severity} Risk Interaction: ${selectedHerb} + ${selectedDrug} (${match.mechanism}).`);
    }

    if (liverDisease) {
      score += 20;
      reasons.push('Hepatic Impairment / Liver Disease (compromised CYP450 microsomal enzyme clearance).');
    }
    if (kidneyDisease) {
      score += 15;
      reasons.push('Renal Impairment (reduced renal tubular excretion of drug & polar metabolites).');
    }
    if (pregnancy) {
      score += 25;
      reasons.push('Pregnancy (high teratogenic and fetal vulnerability risk).');
    }
    if (age > 65) {
      score += 10;
      reasons.push(`Geriatric Patient (Age ${age}: reduced hepatic organ reserve and lower GFR).`);
    }

    const finalScore = Math.min(99, Math.max(15, score));
    const isHigh = finalScore >= 75;
    const isMod = finalScore >= 45;

    setResult({
      riskPercent: finalScore,
      riskLevel: isHigh ? 'Critical High Risk' : isMod ? 'Moderate Risk' : 'Low Risk',
      actionableRecommendation: isHigh
        ? 'AVOID COMBINATION / CONTRAINDICATED'
        : isMod
        ? 'MONITOR CLOSELY / ADJUST DOSAGE'
        : 'SAFE WITH STANDARD MONITORING',
      color: isHigh ? 'rose' : isMod ? 'amber' : 'emerald',
      reasons,
      patientSummary: `${age} y/o ${gender} | Weight: ${weight}kg | Liver: ${liverDisease ? 'Yes' : 'No'} | Kidney: ${kidneyDisease ? 'Yes' : 'No'} | Pregnant: ${pregnancy ? 'Yes' : 'No'}`,
      regimen: `Herb: ${selectedHerb} | Drug: ${selectedDrug}`
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-950 border border-rose-500/30 shadow-xl">
        <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Stethoscope className="w-4 h-4" /> Personalized Clinical Decision Support System
        </div>
        <h2 className="text-xl font-bold text-slate-100">Patient-Specific CDSS Risk Evaluator</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Enter individual patient parameters, liver/kidney comorbidities, geriatric age, and concurrent medication regimens to compute multi-factorial risk scores and actionable physician guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form (5 cols) */}
        <form onSubmit={handleEvaluateCDSS} className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
            <UserCheck className="w-4 h-4 text-emerald-400" /> Patient Demographics & Profile
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Age (Years)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full bg-slate-950 text-slate-100 p-2.5 rounded-xl border border-slate-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full bg-slate-950 text-slate-100 p-2.5 rounded-xl border border-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="text-slate-400 block mb-1">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 p-2.5 rounded-xl border border-slate-800"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Comorbidities */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-xs font-semibold text-slate-400 block">Comorbidities & Special Risk Factors</span>
            <div className="space-y-2 text-xs text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={liverDisease}
                  onChange={(e) => setLiverDisease(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-rose-500 focus:ring-0"
                />
                <span>Liver Impairment / Cirrhosis / Disease</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={kidneyDisease}
                  onChange={(e) => setKidneyDisease(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-rose-500 focus:ring-0"
                />
                <span>Kidney Impairment / Chronic Kidney Disease (CKD)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pregnancy}
                  onChange={(e) => setPregnancy(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-rose-500 focus:ring-0"
                />
                <span>Pregnancy / Lactation</span>
              </label>
            </div>
          </div>

          {/* Regimen Selection */}
          <div className="space-y-3 pt-2 border-t border-slate-800 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Herbal Medicine Taken</label>
              <select
                value={selectedHerb}
                onChange={(e) => setSelectedHerb(e.target.value)}
                className="w-full bg-slate-950 text-slate-100 p-2.5 rounded-xl border border-slate-800"
              >
                {data.herbs.map((h) => (
                  <option key={h.id} value={h.name}>{h.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Pharmaceutical Drug Prescribed</label>
              <select
                value={selectedDrug}
                onChange={(e) => setSelectedDrug(e.target.value)}
                className="w-full bg-slate-950 text-slate-100 p-2.5 rounded-xl border border-slate-800"
              >
                {data.drugs.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-slate-950 font-extrabold text-xs transition-colors shadow-lg shadow-rose-500/20"
          >
            Calculate Personalized Risk Score
          </button>
        </form>

        {/* Right Output Panel (7 cols) */}
        {result ? (
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
              {/* Score Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Personalized Risk Assessment
                  </span>
                  <h3 className="text-xl font-bold text-slate-100 mt-0.5">{result.regimen}</h3>
                  <p className="text-xs text-slate-400 mt-1">{result.patientSummary}</p>
                </div>

                {/* Score Gauge */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Multi-Factorial Risk</span>
                  <span className={`text-3xl font-extrabold ${result.color === 'rose' ? 'text-rose-400' : 'text-amber-400'}`}>
                    {result.riskPercent}%
                  </span>
                </div>
              </div>

              {/* Actionable Recommendation */}
              <div className={`p-5 rounded-xl border space-y-2 ${
                result.color === 'rose'
                  ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                  : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
              }`}>
                <div className="flex items-center gap-2 font-bold text-xs">
                  <AlertOctagon className="w-5 h-5 shrink-0" />
                  <span>ACTIONABLE RECOMMENDATION: {result.actionableRecommendation}</span>
                </div>
              </div>

              {/* Multi-Factorial Reasons */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Clinical Risk Factors & Comorbidity Drivers ({result.reasons.length})
                </h4>
                <div className="space-y-2">
                  {result.reasons.map((reason, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
            Submit patient details to calculate personalized risk.
          </div>
        )}
      </div>
    </div>
  );
};
