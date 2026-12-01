import type { Content } from './types';

export const en: Content = {
  lang: 'en',
  langName: 'English',
  title: 'Slawomir Meczynski, researcher in artificial intelligence',
  description:
    'Slawomir Meczynski works with artificial intelligence the way others work with ink or clay. Research on knowledge graphs, machine perception, logic and the people who live next to these systems.',
  jobTitle: 'Researcher in artificial intelligence',
  role: 'Researcher, artificial intelligence',
  statement: [
    'I work with artificial intelligence the way others work with ink or clay. The material is models and data, the method is science.',
    'I want to know what a machine really knows, what it only appears to know, and what that means for the people who live next to it.',
  ],
  now: [
    'MSc Artificial Intelligence, University of Amsterdam',
    'Research and teaching assistant, honours programme, VU Amsterdam and UvA',
    'Founding R&D Lead, Genosen',
  ],
  brief: [
    {
      label: 'Study',
      items: [
        'MSc Artificial Intelligence, University of Amsterdam, September 2025 to June 2027',
        'Exchange in Artificial Intelligence, Seoul National University, September 2024 to January 2025: conducted Honours Programme research project',
        'BSc Artificial Intelligence, Vrije Universiteit Amsterdam, September 2022 to June 2025, graduated with honours',
        'Fruitport High School, Michigan, 2019 to 2020, as a FLEX finalist of the US Department of State (2.5% acceptance)',
        'Technical School no. 4, Boleslawiec, computer science profile, 2018 to 2022, ranked first in the class of 2022',
        'State Music School in Boleslawiec, first and second degree, 2014 to 2019',
        'Polish Prime Minister Award for achievements in science, 2019 and 2021',
      ],
    },
    {
      label: 'Experience',
      items: [
        'Founding R&D Lead, Genosen, since October 2026: machine learning architecture, deterministic simulation engines and empirical research validation for project P/26',
        'Freelance, since September 2022: websites and e-commerce',
        'AI research intern, Infosys InStep, India, June to August 2026: cross session semantic memory for LLM agents, shipped as a production feature of the company’s platform',
        'Research assistant, Vrije Universiteit Amsterdam, November 2025 to May 2026: LLMs and generative AI',
        'Teaching assistant, Vrije Universiteit Amsterdam, April 2024 to November 2025: Machine Learning, Data Structures and Algorithms for AI, Multi-Agent Systems, History of AI, Ethical AI',
        'Startup Chief IT Architect, Beholst, March to November 2025',
        'AI intern, Ancora Health, July 2024 to February 2025: an application that measures the nutrition of a meal from text and image and keeps track of the daily diet',
        'Startup Chief IT Architect, Gensy, November 2022 to February 2025',
        'IT intern, Combit, Boleslawiec, June to August 2021',
        'IT intern, AMMA, windows and doors manufacturer, Boleslawiec, April to June 2021',
        'Intern, Vanbelkum, USA, February 2019: voice and data solutions',
      ],
    },
  ],
  contactNote: 'Open to collaboration, research conversations and good questions. Write to me.',
  aside: {
    label: 'Off the page',
    text: 'It began with a trumpet: music school, finished with distinction, taught me that a method is practised, not known. A brown belt in karate taught patience, chess taught me to read a position before I move, and travel keeps reminding me that every system looks different from where its people stand.',
  },
  heroCaption:
    'Self portrait as an incomplete knowledge graph. Solid lines are facts. The dashed one is not drawn yet.',
  portraitAlt: 'Portrait of Slawomir Meczynski',
  commercialNote: 'Applications and sites built for clients since 2022, alongside the research.',
  commercial: {
    infosys: {
      name: 'Infosys EdgeVerve',
      tag: 'InStep internship, 2026',
      note: 'Long term memory for the agents built in Topaz AI Next, the Infosys low code agent builder. Facts are kept by meaning across sessions, stay on the company’s own servers, and are switched on with one toggle. On a long conversation benchmark the memory recovered about 71 percent of full context accuracy at about 2 percent of the token cost.',
    },
    magnesCard: {
      name: 'Magnes, business card site',
      tag: 'Matchmaking agency, Poland, 2026',
      note: 'A single page on its own domain that presents the agency and sends visitors on to its main site.',
    },
    magnesLanding: {
      name: 'Magnes, landing page',
      tag: 'Matchmaking agency, Poland, 2025',
      note: 'The agency’s services and packages, with a guided walk through the benefits.',
    },
    magnesDiscreet: {
      name: 'Magnes, discreet service',
      tag: 'Matchmaking agency, Poland, 2025',
      note: 'A page for the discreet service: a three step process and an enrolment form.',
    },
    arawashi: {
      name: 'Arawashi',
      tag: 'Karate club, Poland, in preparation',
      note: 'A club site the club edits itself through a content system. Sign-ups go straight to the club and nothing is stored. Checked for accessibility on every build.',
      linkLabels: { preview: 'preview' },
    },
  },
  ui: {
    works: 'Works',
    worksNote:
      'Examples of recent work.',
    earlier: 'Earlier',
    inBrief: 'In brief',
    contact: 'Contact',
    email: 'Email',
    commercial: 'Commissioned work',
    now: 'Now',
    abstract: 'Original abstract',
    plotted: 'Plotted in your browser with two pens: black 0.3 mm, red 0.5 mm.',
    seed: 'Seed',
    replot: 'Replot',
    language: 'Language',
  },
  works: {
    distillation: {
      title: 'Room to wiggle',
      text: 'A model trained to imitate a stronger teacher ends up better than an identical model trained on the plain answers, although both see the same data and both could represent the better solution. We asked whether the softer signal keeps the student flexible, measured as the effective rank of its weights. Distilled students do keep more of it, and the softer the teacher, the more they keep. Yet forcing that flexibility on an ordinary student does not help, while taking it away from a distilled one erases its advantage. The flexibility is the channel, not the cause.',
      short: 'Why a student that imitates a teacher beats one that learns from plain answers.',
      catalogue:
        'Knowledge distillation. Paired language and vision students, effective rank of weights and gradients, spectral regularisation.',
      caption: 'Same size, same data. The distilled student keeps more of its spectrum.',
    },
    symmetry: {
      title: 'When the symmetry is not quite there',
      text: 'Some networks are built to respect a symmetry exactly, the way a snowflake does. That is a strong advantage until the data only roughly has that symmetry, or the finite set of frames inside the network does not match it. We compared three ways of loosening the constraint on images, point clouds and molecules. Mixing several exactly symmetric templates helped most consistently. Freeing the weights after a symmetric start mostly broke the symmetry without gaining much. Loosening works when it is structured and matched to the data.',
      short: 'Three ways to loosen an exactly symmetric network, and which one is worth it.',
      catalogue:
        'Equivariant networks, Platonic Transformers. Template mixing, auxiliary residuals, equivariant initialisation.',
      caption: 'Frames tied by symmetry, in black. In red, the same frames allowed to drift.',
    },
    pretraining: {
      title: 'What a model reads before it speaks',
      text: 'Language models learn from the open web, and the open web contains harm. We reproduced a recent method that sorts web text into safe, topical and toxic and filters it before training, checked it against two widely used moderation tools, and measured how much harm remains in three large corpora, at a reduced scale. We then stressed the classifiers with deliberately perturbed text, and counted the energy and carbon our own experiments cost.',
      short: 'Reproducing a method that filters harmful text out of web scale training data.',
      catalogue:
        'Reproduction and extension of Mendu et al. (2025). Web corpora, moderation classifiers, adversarial robustness, carbon accounting.',
      caption: 'A web corpus, sorted. Red is what the filter removes.',
    },
    thesis: {
      title: 'Telling a model what it will be asked',
      text: 'A knowledge graph is never finished. Models that complete it learn to guess the missing end of a link. I asked whether such a model learns faster when it is told in advance which kinds of links it will be questioned about. It does, early in training. By the end, the uninformed baseline catches up.',
      short: 'Does a link prediction model learn faster when told what it will be asked?',
      catalogue:
        'Bachelor thesis, Vrije Universiteit Amsterdam. Supervised by Dr. Michael Cochez and Dr. Daniel Daza.',
      caption: 'Given a head h and a relation r, which tail completes the link?',
    },
    recommendation: {
      title: 'The items a model never recommends',
      text: 'A newer kind of recommender does not rank items by similarity. It writes the next item as a short code, piece by piece. We reproduced a recent study claiming that such models can beat strong conventional baselines, on the two usual benchmarks and on a much larger catalogue of about ninety thousand items. The claim held only at scale, and the margin was small. Beyond accuracy, the generative model reached far fewer distinct items across all users, forty percent of the catalogue against fifty-nine. We traced that to the trained model’s own ranking, not to its search or its tokeniser, and every fix we tried bought coverage with accuracy.',
      short: 'Reproducing a generative recommender, and finding how much of the catalogue it never shows.',
      catalogue:
        'Reproduction and extension of Lepage et al., COSETTE and MARIUS. Amazon Beauty, Sports, and Arts, Crafts and Sewing. Code and artefacts released.',
      caption: 'One catalogue. Black is what the baseline shows to someone, red is what the generative model shows.',
    },
    sentence: {
      title: 'One sentence, three questions',
      text: 'Who is mentioned, what is it about, and is the author pleased? We put learned models and hand written rules side by side on all three questions. Learned models do well when the test resembles what they trained on. Rules travel better, but struggle inside specialised domains.',
      short: 'Learned models against hand written rules for entities, topic and sentiment.',
      catalogue: 'Sentence level analysis of named entities, topic and sentiment.',
      caption: 'Entities boxed, sentiment in the margin.',
    },
    gesture: {
      title: 'Calming a shaking hand',
      text: 'A camera sees a hand as twenty-one trembling points. Before a machine can read a gesture, someone has to decide how to steady them. We compared three smoothing filters on a set of three gestures. A weighted moving average gave the most accurate reading, and each filter had its own way of confusing one gesture for another.',
      short: 'Which smoothing filter lets a machine read a hand gesture best.',
      catalogue:
        'Robot Vision, Seoul National University. Hand landmarks, three filters, a support vector machine.',
      caption: 'Black is the raw fingertip. Red is its weighted moving average.',
    },
    logic: {
      title: 'An agent that knows too much',
      text: 'In the standard logic of belief, an ideal agent believes every consequence of everything it believes, at once. No real mind works that way. This paper compares two repairs: letting the agent reach its beliefs through inquiry, and making the logic dynamic, so that belief changes step by step.',
      short: 'Two repairs for the omniscience problem in the logic of belief.',
      catalogue: 'Doxastic logic. Rational inquiry and dynamization.',
      caption: 'Four possible worlds. Learning p removes one.',
    },
    voice: {
      title: 'Is this voice a person?',
      text: 'We trained convolutional networks to look at speech as an image and to say whether a human or a machine produced it. On validation data the model was right 98% of the time. On voices it had never heard it did worse, yet it still generalised.',
      short: 'Networks that look at speech as an image and tell human from synthetic.',
      catalogue: 'Spectrograms, convolutional networks, L1 and L2 regularisation.',
      caption: 'Two voices. One of them was never spoken.',
    },
    tower: {
      title: 'Who is watching the tower?',
      text: 'An ethnographic study at Lotte World Tower, the tallest building in South Korea, where AI systems help run the building and recognise faces. Field observation, a survey and interviews showed that few visitors were aware of it. Once they knew, they were concerned, and people from different countries reacted differently.',
      short: 'What visitors of a Seoul skyscraper know about the systems watching them.',
      catalogue: 'Ethnography, Seoul National University. Supervised by Dr. Chamee Yang.',
      caption: 'Visitors, and what the building sees.',
    },
  },
};
