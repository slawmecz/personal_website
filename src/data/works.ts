export interface Work {
  slug: string;
  sketch: string;
  title: string;
  text: string;
  short: string;
  catalogue: string;
  caption: string;
  featured: boolean;
  links?: { label: string; href: string }[];
}

export const works: Work[] = [
  {
    slug: 'distillation',
    sketch: 'distill',
    featured: true,
    title: 'Room to wiggle',
    text: 'A model trained to imitate a stronger teacher ends up better than an identical model trained on the plain answers, although both see the same data and both could represent the better solution. We asked whether the softer signal keeps the student flexible, measured as the effective rank of its weights. Distilled students do keep more of it, and the softer the teacher, the more they keep. Yet forcing that flexibility on an ordinary student does not help, while taking it away from a distilled one erases its advantage. The flexibility is the channel, not the cause.',
    short: 'Why a student that imitates a teacher beats one that learns from plain answers.',
    catalogue:
      'Knowledge distillation. Paired language and vision students, effective rank of weights and gradients, spectral regularisation.',
    caption: 'Same size, same data. The distilled student keeps more of its spectrum.',
  },
  {
    slug: 'symmetry',
    sketch: 'platonic',
    featured: true,
    title: 'When the symmetry is not quite there',
    text: 'Some networks are built to respect a symmetry exactly, the way a snowflake does. That is a strong advantage until the data only roughly has that symmetry, or the finite set of frames inside the network does not match it. We compared three ways of loosening the constraint on images, point clouds and molecules. Mixing several exactly symmetric templates helped most consistently. Freeing the weights after a symmetric start mostly broke the symmetry without gaining much. Loosening works when it is structured and matched to the data.',
    short: 'Three ways to loosen an exactly symmetric network, and which one is worth it.',
    catalogue: 'Equivariant networks, Platonic Transformers. Template mixing, auxiliary residuals, equivariant initialisation.',
    caption: 'Frames tied by symmetry, in black. In red, the same frames allowed to drift.',
  },
  {
    slug: 'pretraining',
    sketch: 'filter',
    featured: true,
    title: 'What a model reads before it speaks',
    text: 'Language models learn from the open web, and the open web contains harm. We reproduced a recent method that sorts web text into safe, topical and toxic and filters it before training, checked it against two widely used moderation tools, and measured how much harm remains in three large corpora, at a reduced scale. We then stressed the classifiers with deliberately perturbed text, and counted the energy and carbon our own experiments cost.',
    short: 'Reproducing a method that filters harmful text out of web scale training data.',
    catalogue:
      'Reproduction and extension of Mendu et al. (2025). Web corpora, moderation classifiers, adversarial robustness, carbon accounting.',
    caption: 'A web corpus, sorted. Red is what the filter removes.',
  },
  {
    slug: 'thesis',
    sketch: 'thesis',
    featured: true,
    title: 'Telling a model what it will be asked',
    text: 'A knowledge graph is never finished. Models that complete it learn to guess the missing end of a link. I asked whether such a model learns faster when it is told in advance which kinds of links it will be questioned about. It does, early in training. By the end, the uninformed baseline catches up.',
    short: 'Does a link prediction model learn faster when told what it will be asked?',
    catalogue:
      'Bachelor thesis, Vrije Universiteit Amsterdam. Supervised by Dr. Michael Cochez and Dr. Daniel Daza.',
    caption: 'Given a head h and a relation r, which tail completes the link?',
    links: [
      {
        label: 'Thesis',
        href: 'https://github.com/slawmecz/link-prediction-thesis/blob/main/Pre_Informed_Training_in_Link_Prediction_Meczynski_2025.pdf',
      },
      { label: 'Code', href: 'https://github.com/slawmecz/link-prediction-thesis' },
    ],
  },
  {
    slug: 'recommendation',
    sketch: 'catalogue',
    featured: true,
    title: 'The items a model never recommends',
    text: 'A newer kind of recommender does not rank items by similarity. It writes the next item as a short code, piece by piece. We reproduced a recent study claiming that such models can beat strong conventional baselines, on the two usual benchmarks and on a much larger catalogue of about ninety thousand items. The claim held only at scale, and the margin was small. Beyond accuracy, the generative model reached far fewer distinct items across all users, forty percent of the catalogue against fifty-nine. We traced that to the trained model’s own ranking, not to its search or its tokeniser, and every fix we tried bought coverage with accuracy.',
    short: 'Reproducing a generative recommender, and finding how much of the catalogue it never shows.',
    catalogue:
      'Reproduction and extension of Lepage et al., COSETTE and MARIUS. Amazon Beauty, Sports, and Arts, Crafts and Sewing. Code and artefacts released.',
    caption: 'One catalogue. Black is what the baseline shows to someone, red is what the generative model shows.',
    links: [{ label: 'Code', href: 'https://github.com/slawmecz/rec_sys_cosette_marius' }],
  },
  {
    slug: 'sentence',
    sketch: 'sentence',
    featured: false,
    title: 'One sentence, three questions',
    text: 'Who is mentioned, what is it about, and is the author pleased? We put learned models and hand written rules side by side on all three questions. Learned models do well when the test resembles what they trained on. Rules travel better, but struggle inside specialised domains.',
    short: 'Learned models against hand written rules for entities, topic and sentiment.',
    catalogue: 'Sentence level analysis of named entities, topic and sentiment.',
    caption: 'Entities boxed, sentiment in the margin.',
  },
  {
    slug: 'gesture',
    sketch: 'gesture',
    featured: false,
    title: 'Calming a shaking hand',
    text: 'A camera sees a hand as twenty-one trembling points. Before a machine can read a gesture, someone has to decide how to steady them. We compared three smoothing filters on a set of three gestures. A weighted moving average gave the most accurate reading, and each filter had its own way of confusing one gesture for another.',
    short: 'Which smoothing filter lets a machine read a hand gesture best.',
    catalogue: 'Robot Vision, Seoul National University. Hand landmarks, three filters, a support vector machine.',
    caption: 'Black is the raw fingertip. Red is its weighted moving average.',
    links: [{ label: 'Code', href: 'https://github.com/slawmecz/gesture_recognition' }],
  },
  {
    slug: 'logic',
    sketch: 'logic',
    featured: false,
    title: 'An agent that knows too much',
    text: 'In the standard logic of belief, an ideal agent believes every consequence of everything it believes, at once. No real mind works that way. This paper compares two repairs: letting the agent reach its beliefs through inquiry, and making the logic dynamic, so that belief changes step by step.',
    short: 'Two repairs for the omniscience problem in the logic of belief.',
    catalogue: 'Doxastic logic. Rational inquiry and dynamization.',
    caption: 'Four possible worlds. Learning p removes one.',
  },
  {
    slug: 'voice',
    sketch: 'voice',
    featured: false,
    title: 'Is this voice a person?',
    text: 'We trained convolutional networks to look at speech as an image and to say whether a human or a machine produced it. On validation data the model was right 98% of the time. On voices it had never heard it did worse, yet it still generalised.',
    short: 'Networks that look at speech as an image and tell human from synthetic.',
    catalogue: 'Spectrograms, convolutional networks, L1 and L2 regularisation.',
    caption: 'Two voices. One of them was never spoken.',
  },
  {
    slug: 'tower',
    sketch: 'tower',
    featured: false,
    title: 'Who is watching the tower?',
    text: 'An ethnographic study at Lotte World Tower, the tallest building in South Korea, where AI systems help run the building and recognise faces. Field observation, a survey and interviews showed that few visitors were aware of it. Once they knew, they were concerned, and people from different countries reacted differently.',
    short: 'What visitors of a Seoul skyscraper know about the systems watching them.',
    catalogue: 'Ethnography, Seoul National University. Supervised by Dr. Chamee Yang.',
    caption: 'Visitors, and what the building sees.',
  },
];
