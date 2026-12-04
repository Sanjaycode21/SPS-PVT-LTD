import { ServiceItem } from '../types';

export const servicesData: ServiceItem[] = [
  {
    id: 'small-molecules',
    number: '01',
    title: 'Small Molecules',
    tagline: 'Comprehensive CDMO capabilities specialised in small molecule development and API manufacturing',
    description: 'At the heart of pharmaceutical innovation lies SHITAL PRATHIKSHA’s comprehensive CDMO capabilities, specialised in small molecule development and API manufacturing. Our state-of-the-art facilities combine cutting-edge technology with decades of expertise to deliver exceptional results across the entire development spectrum.',
    paragraphs: [
      'Our small molecule capabilities encompass the complete development journey. From initial process development through pilot batches to commercial manufacturing, we provide seamless integration of services. Our advanced analytical capabilities ensure precise characterisation and optimal process control, while our scalable manufacturing solutions adapt to evolving project needs.',
      'Our development approach integrates Quality by Design (QbD) principles from the outset. This systematic methodology development minimises risk, optimises processes, and ensures robust manufacturing outcomes. Our regulatory expertise ensures compliance with global standards, supporting smooth submission processes and market approval.',
      'Sustainability and efficiency drive our operations. Through green chemistry initiatives and innovative process solutions, we minimise environmental impact while maintaining superior quality. Our integrated project management ensures transparent communication and timely delivery at every development stage.'
    ],
    capabilities: [
      'Heterocyclic Chemistry',
      'Peptide Synthesis',
      'Multi-step Synthesis',
      'Carbon-Carbon Bond Formation',
      'Functional Group Manipulations',
      'Organometallic Chemistry'
    ],
    highlight: 'Quality by Design (QbD) & Green Chemistry Methodologies',
    image: '/images/supplied/synthesis-apparatus.jpg'
  },
  {
    id: 'api-intermediates',
    number: '02',
    title: 'API & Intermediates Development',
    tagline: 'Generic Active Pharmaceutical Ingredients and complex intermediate synthesis',
    description: 'SHITAL PRATHIKSHA specialises in Generic Active Pharmaceutical Ingredients (APIs) and Intermediates, providing comprehensive development services that transform your chemical compounds into high-quality pharmaceutical ingredients.',
    paragraphs: [
      'Our comprehensive end-to-end capabilities encompass every stage of the product life cycle, providing you with the expertise and support needed to navigate complex regulatory environments while optimising time-to-market and cost efficiency.'
    ],
    capabilities: [
      'Research & Early Development',
      'Process Development & Optimization',
      'Scale-Up & Technology Transfer',
      'Regulatory Support & Documentation',
      'Commercial Manufacturing'
    ],
    highlight: 'End-to-End Product Lifecycle Support',
    image: '/images/supplied/molecular-research.jpg'
  },
  {
    id: 'rsms',
    number: '03',
    title: 'RSMs (Regulatory Starting Materials)',
    tagline: 'Strategic selection, justification, and qualification of critical raw materials',
    description: 'The identification and justification of RSMs represents a critical strategic decision in pharmaceutical development. This pivotal step influences regulatory strategy, supply chain logistics, and manufacturing economics throughout the product life cycle.',
    paragraphs: [
      'SHITAL PRATHIKSHA offers comprehensive expertise in RSM selection, helping you navigate this complex process while ensuring regulatory compliance and operational efficiency.'
    ],
    capabilities: [
      'Scientific Justification Development',
      'Supplier Qualification & Management',
      'Risk-Based Approach',
      'Documentation Processes',
      'Regulatory Agency Interaction',
      'Product Lifecycle Management'
    ],
    highlight: 'ICH & Regulatory Strategy Alignment',
    image: '/images/supplied/chemical-intermediates.jpg'
  },
  {
    id: 'process-development',
    number: '04',
    title: 'Process Development & Tech Transfer',
    tagline: 'Systematic innovation transforming laboratory syntheses into commercial scale-up',
    description: 'SHITAL PRATHIKSHA delivers comprehensive process development capabilities throughout the pharmaceutical product lifecycle. We employ a systematic, innovative technology-driven approach to transform laboratory-scale syntheses into robust commercial manufacturing processes.',
    paragraphs: [
      'Our process development team excels in route selection, optimisation, and scale-up activities. We implement Quality by Design (QbD) principles from the earliest stages, utilising Design of Experiments (DoE) methodologies to establish critical process parameters and define appropriate in-process control strategies.',
      'We specialise in optimising chemical processes to enhance yields, reduce impurities, and improve sustainability profiles. Our process safety expertise allows for thorough evaluation of thermal hazards, ensuring safe operations at all scales.',
      'Our technology transfer approach emphasises knowledge preservation and practical application. We maintain dedicated technology transfer teams combining scientific, engineering, and regulatory expertise. These cross-functional specialists develop comprehensive transfer packages documenting all process details, analytical methods, and control strategies. We implement rigorous risk assessment protocols to identify potential challenges before they impact timelines or quality. Demonstration batches validate transfer.'
    ],
    capabilities: [
      'Route Selection & Synthetic Scouting',
      'Design of Experiments (DoE)',
      'Process Safety & Thermal Hazard Evaluation',
      'In-Process Control Strategies',
      'Comprehensive Tech Transfer Packages',
      'Demonstration Batches & Scale Validation'
    ],
    highlight: 'Rigorous DoE & Thermal Process Safety Protocols',
    image: '/images/supplied/process-development.jpg'
  },
  {
    id: 'fte-based',
    number: '05',
    title: 'FTE-Based Process Development',
    tagline: 'Dedicated scientific talent ensuring continuous progress from concept to commercialisation',
    description: 'SHITAL PRATHIKSHA’s FTE model delivers dedicated scientific expertise for pharmaceutical process development projects. This resource-based approach provides maximum flexibility and scientific continuity throughout your development journey, ensuring seamless progress from concept to commercialisation.',
    paragraphs: [
      'Our FTE teams specialize in comprehensive chemical process development, offering expertise in route selection, reaction optimization, and scalable methodologies. Each dedicated scientist brings specialized knowledge in synthetic organic chemistry, organometallic transformations, and heterocyclic synthesis techniques.',
      'The FTE model allows for rapid iteration of experimental designs, with continuous refinement of process parameters to achieve optimal outcomes.'
    ],
    capabilities: [
      'Dedicated Scientific Teams',
      'Rapid Experimental Design Iteration',
      'Synthetic Organic Chemistry Expertise',
      'Organometallic Transformation Units',
      'Continuous Parameter Refinement',
      'Transparent Weekly Reporting & Scientific Continuity'
    ],
    highlight: 'Agile Resource Allocation & Maximum Scientific Continuity',
    image: '/images/supplied/research-laboratory.jpg'
  },
  {
    id: 'cdmo',
    number: '06',
    title: 'CDMO (Contract Development & Manufacturing)',
    tagline: 'Preclinical to tonne-scale commercial manufacturing with extreme reaction envelopes',
    description: 'SHITAL PRATHIKSHA’s full-service CDMO delivers integrated pharmaceutical development and manufacturing capabilities across your entire product lifecycle. We combine scientific expertise, regulatory knowledge, and manufacturing excellence to transform promising molecules into market-ready pharmaceutical products.',
    paragraphs: [
      'At any phase of the molecule from preclinical to kilogram scale production of toxicological batches, up-scaled clinical manufacture, or commercial manufacture on tonne-scale – our powerful production capacity and flexibility provides effective quality solutions.',
      'At present, our production can handle a series of challenging reactions including cryogenic reaction, high temperature reactions, and high pressure reactions.'
    ],
    capabilities: [
      'Preclinical to Kilogram Scale Production',
      'Toxicological & Clinical Trial Batches',
      'Commercial Tonne-Scale Manufacturing',
      'Cryogenic Reactions',
      'High Temperature Reactions',
      'High Pressure Reactions'
    ],
    highlight: 'Cryogenic, High Pressure & High Temperature Capabilities',
    image: '/images/supplied/laboratory-team.jpg'
  },
  {
    id: 'impurities',
    number: '07',
    title: 'Impurities',
    tagline: 'Comprehensive identification, characterization, and strict regulatory control',
    description: 'In the demanding landscape of pharmaceutical manufacturing, controlling impurities during API synthesis represents a cornerstone of product quality, patient safety, and regulatory compliance.',
    paragraphs: [
      'SHITAL PRATHIKSHA employs sophisticated strategies and technologies to identify, characterise, and implement comprehensive impurity control strategies throughout the development and manufacturing process that meet global regulatory standards while maintaining manufacturing efficiency.'
    ],
    capabilities: [
      'Impurity Identification & Characterization',
      'Process-Related Impurity Management',
      'Degradation Product Control',
      'Genotoxic Impurity Control',
      'Method Development & Validation',
      'Regulatory Documentation'
    ],
    highlight: 'Genotoxic & Degradation Profiling Under Global Standards',
    image: '/images/supplied/sample-analysis.jpg'
  }
];
