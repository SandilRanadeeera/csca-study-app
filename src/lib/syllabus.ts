/**
 * CSCA Exam Syllabus Data
 * Based on official 2025 syllabus from csca.cn
 */

export interface SyllabusTopic {
  id: string;
  name: string;
  description: string;
}

export interface SyllabusModule {
  id: string;
  name: string;
  topics: SyllabusTopic[];
}

export interface SubjectSyllabus {
  subject: 'mathematics' | 'physics' | 'chemistry' | 'professional-chinese';
  displayName: string;
  examFormat: {
    questions: number;
    minutes: number;
    language: string[];
    scoreRange: string;
  };
  modules: SyllabusModule[];
}

// Mathematics Syllabus
export const mathematicsSyllabus: SubjectSyllabus = {
  subject: 'mathematics',
  displayName: 'Mathematics',
  examFormat: {
    questions: 48,
    minutes: 60,
    language: ['English', 'Chinese'],
    scoreRange: '0–100',
  },
  modules: [
    {
      id: 'sets-inequalities',
      name: 'Sets and Inequalities',
      topics: [
        { id: 'set-definition', name: 'Definition, Operations & Representation of Sets', description: 'Set-builder notation, union, intersection, complement, Venn diagrams, subsets (2ⁿ)' },
        { id: 'inequality-properties', name: 'Basic Properties of Inequalities', description: 'Sign reversal when multiplying/dividing by negative numbers' },
        { id: 'quadratic-inequalities', name: 'Quadratic Inequalities', description: 'Find roots, use parabola shape to determine solution intervals' },
        { id: 'rational-inequalities', name: 'Rational Inequalities', description: 'Sign charts, exclude denominator zeros' },
      ],
    },
    {
      id: 'functions-sequences-derivatives',
      name: 'Functions, Sequences & Derivatives',
      topics: [
        { id: 'domain-range', name: 'Domain & Range', description: 'Logarithms, square roots, rational functions' },
        { id: 'parity', name: 'Parity (Odd/Even Functions)', description: 'f(−x) = f(x) (even), f(−x) = −f(x) (odd)' },
        { id: 'monotonicity', name: 'Monotonicity', description: 'Increasing/decreasing intervals' },
        { id: 'exponent-log', name: 'Exponent & Logarithm Laws', description: 'Sketch y = aˣ, y = logₐx' },
        { id: 'trigonometry', name: 'Trigonometric Functions', description: 'Exact values (0°,30°,45°,60°,90°), identities, period/phase shift' },
        { id: 'arithmetic-sequences', name: 'Arithmetic Sequences', description: 'aₙ = a₁ + (n−1)d, sum formula' },
        { id: 'geometric-sequences', name: 'Geometric Sequences', description: 'aₙ = a₁rⁿ⁻¹, Sₙ = a₁(1−rⁿ)/(1−r) for r≠1' },
        { id: 'derivatives-basics', name: 'Basics of Derivatives', description: 'Power rule, tangent slope, max/min values' },
      ],
    },
    {
      id: 'geometry-algebra',
      name: 'Geometry & Algebra',
      topics: [
        { id: 'lines', name: 'Lines', description: 'Slope, equation forms, parallel/perpendicular, point-to-line distance' },
        { id: 'circles', name: 'Circles', description: 'Standard form, completing the square, line-circle intersection' },
        { id: 'ellipses-hyperbolas', name: 'Ellipses & Hyperbolas', description: 'Standard equations, a/b/c, foci, eccentricity, asymptotes' },
        { id: 'parabolas', name: 'Parabolas', description: 'Focus and directrix from standard equation' },
        { id: 'vectors', name: 'Vectors', description: 'Coordinates, magnitude, dot product, angle, perpendicular (dot=0)' },
        { id: 'complex-numbers', name: 'Complex Numbers', description: 'i² = −1, four operations, conjugate, modulus' },
        { id: 'solid-geometry', name: 'Solid Geometry (3D Coordinates)', description: 'Points in 3D, distances, vectors in space' },
      ],
    },
    {
      id: 'probability-statistics',
      name: 'Probability & Statistics',
      topics: [
        { id: 'classical-probability', name: 'Classical Probability', description: 'Equally likely outcomes, basic counting' },
        { id: 'mean-variance', name: 'Mean & Variance', description: 'Calculate from small data sets' },
        { id: 'normal-distribution', name: 'Normal Distribution', description: 'Symmetric about μ, σ controls width, P(X > μ) = 0.5' },
      ],
    },
  ],
};

// Physics Syllabus
export const physicsSyllabus: SubjectSyllabus = {
  subject: 'physics',
  displayName: 'Physics',
  examFormat: {
    questions: 48,
    minutes: 60,
    language: ['English', 'Chinese'],
    scoreRange: '0–100',
  },
  modules: [
    {
      id: 'mechanics',
      name: 'Mechanics',
      topics: [
        { id: 'kinematics', name: 'Kinematics', description: 'Displacement, velocity, acceleration, uniformly accelerated motion, free fall' },
        { id: 'newton-laws', name: "Newton's Laws of Motion", description: 'F=ma, friction f=μN, inclined plane force resolution' },
        { id: 'momentum', name: 'Momentum & Impulse', description: 'p=mv, FΔt=Δp, conservation in collisions/explosions' },
        { id: 'work-energy', name: 'Work & Energy', description: 'W=Fs cosθ, KE=½mv², PE=mgh, power P=W/t, conservation of mechanical energy' },
        { id: 'circular-gravitation', name: 'Circular Motion & Universal Gravitation', description: 'a=v²/r, F=GMm/r², satellite orbital speed' },
        { id: 'oscillations-waves', name: 'Simple Harmonic Motion & Mechanical Waves', description: 'T=2π√(m/k) spring, T=2π√(L/g) pendulum, v=fλ' },
      ],
    },
    {
      id: 'electromagnetism',
      name: 'Electromagnetism',
      topics: [
        { id: 'electrostatics', name: 'Electrostatic Fields', description: "Coulomb's law, E=F/q, electric potential" },
        { id: 'dc-circuits', name: 'DC Circuits', description: "Ohm's law V=IR, series/parallel resistors, P=VI" },
        { id: 'magnetic-fields', name: 'Magnetic Fields', description: 'Magnetic induction, Ampère force F=BIL, Lorentz force F=qvB, hand rules' },
        { id: 'electromagnetic-induction', name: 'Electromagnetic Induction', description: "Faraday's law emf=ΔΦ/Δt, Lenz's law for direction" },
      ],
    },
    {
      id: 'thermodynamics',
      name: 'Thermodynamics',
      topics: [
        { id: 'kinetic-theory', name: 'Kinetic Molecular Theory', description: 'Microscopic model of gas behavior' },
        { id: 'ideal-gas', name: 'Ideal Gas Equation', description: 'pV=nRT (temperature in kelvin)' },
        { id: 'first-law', name: 'First Law of Thermodynamics', description: 'ΔU = Q + W (W = work done on the gas)' },
      ],
    },
    {
      id: 'optics',
      name: 'Optics',
      topics: [
        { id: 'geometrical-optics', name: 'Geometrical Optics', description: 'Laws of reflection/refraction, n₁sinθ₁=n₂sinθ₂' },
        { id: 'physical-optics', name: 'Physical Optics', description: 'Interference and diffraction, double-slit Δx=Lλ/d' },
      ],
    },
    {
      id: 'modern-physics',
      name: 'Modern Physics',
      topics: [
        { id: 'photoelectric', name: 'Photoelectric Effect', description: 'E=hν, K_max = hν − W₀' },
        { id: 'atomic-structure', name: 'Atomic Structure', description: 'Energy levels, atomic spectra' },
        { id: 'nuclear-physics', name: 'Basic Nuclear Physics', description: 'Alpha/beta/gamma decay, half-life' },
      ],
    },
  ],
};

// Chemistry Syllabus
export const chemistrySyllabus: SubjectSyllabus = {
  subject: 'chemistry',
  displayName: 'Chemistry',
  examFormat: {
    questions: 48,
    minutes: 60,
    language: ['English', 'Chinese'],
    scoreRange: '0–100',
  },
  modules: [
    {
      id: 'basic-concepts-calculations',
      name: 'Basic Chemical Concepts & Calculations',
      topics: [
        { id: 'classification-substances', name: 'Classification of Substances & Changes of State', description: 'Elements, compounds, mixtures, physical/chemical changes' },
        { id: 'chemical-notation', name: 'Chemical Notation & Writing Equations', description: 'Formulas, balancing equations, state symbols' },
        { id: 'concentration-ph', name: 'Solution Concentration & pH Calculations', description: 'c=n/V, pH=−log[H⁺], Kw=1.0×10⁻¹⁴ at 25°C' },
        { id: 'mole-calculations', name: 'Calculations with Amount of Substance (Moles)', description: 'n=m/M, n=N/Nₐ, molar volume 22.4 L at STP' },
        { id: 'ideal-gas-applications', name: 'Applications of Ideal Gas Equation', description: 'pV=nRT with T in kelvin' },
      ],
    },
    {
      id: 'properties-reactions',
      name: 'Properties of Substances & Reactions',
      topics: [
        { id: 'inorganic-properties', name: 'Properties of Common Inorganic Substances', description: 'Elements, oxides, acids, bases, salts (Na, Al, Fe, Cl, S, N compounds)' },
        { id: 'organic-basics', name: 'Basic Organic Compounds', description: 'Alkanes, alkenes, alkynes, benzene; alcohols, aldehydes, carboxylic acids, esters; substitution vs addition' },
        { id: 'redox-reactions', name: 'Identifying Redox Reactions', description: 'Oxidation numbers, oxidizing/reducing agents' },
        { id: 'ionic-reactions', name: 'Ionic Reactions & Testing Methods', description: 'Ion tests: Cl⁻ (AgNO₃), SO₄²⁻ (BaCl₂), Fe³⁺ (KSCN), NH₄⁺ (NaOH+heat)' },
      ],
    },
    {
      id: 'chemical-theories',
      name: 'Chemical Theories & Principles',
      topics: [
        { id: 'atomic-structure', name: 'Atomic Structure & Periodic Law', description: 'Periodic trends: radius, electronegativity, ionization energy' },
        { id: 'bonding', name: 'Chemical Bonds & Intermolecular Forces', description: 'Ionic, covalent, metallic; polar/non-polar; hydrogen bonds' },
        { id: 'rate-equilibrium', name: 'Reaction Rate & Chemical Equilibrium', description: 'Factors affecting rate, Le Chatelier\'s principle, catalysts' },
        { id: 'electrolytes', name: 'Electrolyte Solution Theory', description: 'Strong/weak electrolytes, weak acid ionization, salt hydrolysis' },
      ],
    },
    {
      id: 'experiments-applications',
      name: 'Chemical Experiments & Applications',
      topics: [
        { id: 'lab-safety', name: 'Laboratory Safety & Apparatus', description: 'Equipment use, safety protocols' },
        { id: 'gas-preparation', name: 'Preparation & Testing of Common Gases', description: 'O₂, CO₂, H₂, NH₃, Cl₂; collection by water/air displacement' },
        { id: 'separation-purification', name: 'Methods of Separation & Purification', description: 'Filtration, evaporation, distillation, extraction' },
        { id: 'industrial-processes', name: 'Analysis of Industrial Chemical Processes', description: 'Haber process: N₂ + 3H₂ ⇌ 2NH₃ (exothermic, high pressure favored)' },
      ],
    },
  ],
};

// Professional Chinese - not detailed in syllabus, placeholder
export const professionalChineseSyllabus: SubjectSyllabus = {
  subject: 'professional-chinese',
  displayName: 'Professional Chinese',
  examFormat: {
    questions: 80,
    minutes: 90,
    language: ['Chinese only'],
    scoreRange: '0–100',
  },
  modules: [
    {
      id: 'humanities',
      name: 'Humanities Track',
      topics: [
        { id: 'humanities-reading', name: 'Reading Comprehension', description: 'Literary, historical, philosophical texts' },
        { id: 'humanities-vocab', name: 'Vocabulary & Grammar', description: 'Classical and modern Chinese vocabulary' },
        { id: 'humanities-writing', name: 'Writing & Expression', description: 'Essay structure, argumentation' },
      ],
    },
    {
      id: 'stem',
      name: 'STEM Track',
      topics: [
        { id: 'stem-reading', name: 'Technical Reading', description: 'Science, engineering, medical texts' },
        { id: 'stem-vocab', name: 'STEM Vocabulary', description: 'Technical terminology in Chinese' },
        { id: 'stem-writing', name: 'Technical Writing', description: 'Reports, abstracts, data description' },
      ],
    },
  ],
};

export const allSyllabi = [
  mathematicsSyllabus,
  physicsSyllabus,
  chemistrySyllabus,
  professionalChineseSyllabus,
];

export function getSyllabus(subject: string): SubjectSyllabus | undefined {
  return allSyllabi.find(s => s.subject === subject);
}