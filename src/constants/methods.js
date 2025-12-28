// Reliability and Maintenance Methods Taxonomy

export const METHODS = {
  fmea: {
    name: 'FMEA',
    full: 'Failure Mode and Effects Analysis',
    description: 'Systematic identification of failure modes.',
    when: 'Use during design.',
    hasWorksheet: true
  },
  fmeca: {
    name: 'FMECA',
    full: 'FMEA + Criticality',
    description: 'FMEA with RPN ranking.',
    when: 'Use to prioritize risks.',
    hasWorksheet: true
  },
  eta: {
    name: 'ETA',
    full: 'Event Tree Analysis',
    description: 'Forward analysis from initiating event.',
    when: 'Use for accident sequences.',
    hasWorksheet: true
  },
  fta: {
    name: 'FTA',
    full: 'Fault Tree Analysis',
    description: 'Top-down Boolean logic analysis.',
    when: 'Use for root cause.',
    hasWorksheet: true
  },
  cea: {
    name: 'CEA',
    full: 'Cause Effect Analysis',
    description: 'Fishbone diagram mapping.',
    when: 'Use for brainstorming.',
    hasWorksheet: false
  },
  partscount: {
    name: 'Parts Count',
    full: 'Parts Count Method',
    description: 'Sum part failure rates.',
    when: 'Use for early estimates.',
    hasWorksheet: true
  },
  partsstress: {
    name: 'Parts Stress',
    full: 'Parts Stress Method',
    description: 'Derating with stress factors.',
    when: 'Use for detailed prediction.',
    hasWorksheet: true
  },
  markov: {
    name: 'Availability',
    full: 'Markov / Availability',
    description: 'Repairable system modeling with A = μ/(λ+μ).',
    when: 'Use when repair is possible.',
    hasWorksheet: true
  },
  reliability: {
    name: 'R(t)',
    full: 'Reliability Function',
    description: 'Time-dependent survival.',
    when: 'Use for mission life.',
    hasWorksheet: true
  },
  maintenance: {
    name: 'Maintenance',
    full: 'Maintenance Cost Models',
    description: 'Total cost of ownership including PM, CM, software, and lifecycle costs.',
    when: 'Use for OpEx planning.',
    hasWorksheet: true
  }
};

export const TAXONOMY = {
  failure: {
    name: 'Failure Analysis',
    color: '#f43f5e',
    children: {
      inductive: {
        name: 'Inductive',
        methods: ['fmea', 'fmeca', 'eta']
      },
      deductive: {
        name: 'Deductive',
        methods: ['fta']
      },
      cea: {
        name: 'Cause Effect',
        methods: ['cea']
      }
    }
  },
  rate: {
    name: 'Failure Rate',
    color: '#0ea5e9',
    children: {
      methods: ['partscount', 'partsstress']
    }
  },
  system: {
    name: 'System & Cost',
    color: '#10b981',
    children: {
      methods: ['markov', 'reliability', 'maintenance']
    }
  }
};
