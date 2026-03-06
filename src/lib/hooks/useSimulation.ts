'use client';

import { useMemo, useState, useCallback } from 'react';
import type {
  CompanyProfile,
  ScenarioConfig,
  FinancingInstrument,
  SimulationOutputs,
} from '@/lib/types';
import { companyProfiles, scenarioDefaults, financingDefaults } from '@/lib/data';
import { runSimulation } from '@/lib/engine';

export function useSimulation() {
  const [selectedCompanyId, setSelectedCompanyId] = useState(companyProfiles[0].id);
  const [activeScenarioIds, setActiveScenarioIds] = useState<Set<string>>(new Set());
  const [financing, setFinancing] = useState<FinancingInstrument[]>(
    () => financingDefaults.map((f) => ({ ...f }))
  );

  const company = useMemo(
    () => companyProfiles.find((c) => c.id === selectedCompanyId) ?? companyProfiles[0],
    [selectedCompanyId]
  );

  const activeScenarios = useMemo(
    () => scenarioDefaults.filter((s) => activeScenarioIds.has(s.id)),
    [activeScenarioIds]
  );

  const toggleScenario = useCallback((id: string) => {
    setActiveScenarioIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const updateFinancing = useCallback((index: number, instrument: FinancingInstrument) => {
    setFinancing((prev) => {
      const next = [...prev];
      next[index] = instrument;
      return next;
    });
  }, []);

  const selectCompany = useCallback((id: string) => {
    setSelectedCompanyId(id);
  }, []);

  const resetToDefaults = useCallback(() => {
    setSelectedCompanyId(companyProfiles[0].id);
    setActiveScenarioIds(new Set());
    setFinancing(financingDefaults.map((f) => ({ ...f })));
  }, []);

  const simulation: SimulationOutputs = useMemo(
    () =>
      runSimulation({
        company,
        scenarios: activeScenarios,
        financing,
      }),
    [company, activeScenarios, financing]
  );

  return {
    // State
    company,
    companies: companyProfiles,
    selectedCompanyId,
    scenarios: scenarioDefaults,
    activeScenarioIds,
    financing,
    simulation,

    // Actions
    selectCompany,
    toggleScenario,
    updateFinancing,
    resetToDefaults,
  };
}
