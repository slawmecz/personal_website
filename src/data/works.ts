export interface Work {
  slug: string;
  sketch: string;
  title: string;
  text: string;
  catalogue: string;
  caption: string;
  link?: { label: string; href: string };
}

export const works: Work[] = [
  {
    slug: 'thesis',
    sketch: 'thesis',
    title: 'Telling a model what it will be asked',
    text: 'A knowledge graph is never finished. Models that complete it learn to guess the missing end of a link. I asked whether such a model learns faster when it is told in advance which kinds of links it will be questioned about. It does, early in training. By the end, the uninformed baseline catches up.',
    catalogue:
      'Bachelor thesis, Vrije Universiteit Amsterdam. Link prediction with pre-informed model training. Supervised by Dr. Michael Cochez and Dr. Daniel Daza.',
    caption: 'Given a head h and a relation r, which tail completes the link?',
    link: { label: 'Code', href: 'https://github.com/slawmecz/link-prediction-thesis' },
  },
  {
    slug: 'gesture',
    sketch: 'gesture',
    title: 'Calming a shaking hand',
    text: 'A camera sees a hand as twenty-one trembling points. Before a machine can read a gesture, someone has to decide how to steady them. We compared three smoothing filters on a set of three gestures. A weighted moving average gave the most accurate reading, and each filter had its own way of confusing one gesture for another.',
    catalogue:
      'Robot Vision, Seoul National University. Hand landmarks, three filters, a support vector machine.',
    caption: 'Black is the raw fingertip. Red is its weighted moving average.',
    link: { label: 'Code', href: 'https://github.com/slawmecz/gesture_recognition' },
  },
  {
    slug: 'voice',
    sketch: 'voice',
    title: 'Is this voice a person?',
    text: 'We trained convolutional networks to look at speech as an image and to say whether a human or a machine produced it. On validation data the model was right 98% of the time. On voices it had never heard it did worse, yet it still generalised.',
    catalogue: 'Spectrograms, convolutional networks, L1 and L2 regularisation.',
    caption: 'Two voices. One of them was never spoken.',
  },
  {
    slug: 'sentence',
    sketch: 'sentence',
    title: 'One sentence, three questions',
    text: 'Who is mentioned, what is it about, and is the author pleased? We put learned models and hand written rules side by side on all three questions. Learned models do well when the test resembles what they trained on. Rules travel better, but struggle inside specialised domains.',
    catalogue:
      'Named entities, topic and sentiment at sentence level. A quantitative and qualitative study.',
    caption: 'Entities boxed, sentiment in the margin.',
  },
  {
    slug: 'logic',
    sketch: 'logic',
    title: 'An agent that knows too much',
    text: 'In the standard logic of belief, an ideal agent believes every consequence of everything it believes, at once. No real mind works that way. This paper compares two repairs: letting the agent reach its beliefs through inquiry, and making the logic dynamic, so that belief changes step by step.',
    catalogue:
      'Doxastic logic. Solving the omniscience problem of ideal agents by rational inquiry and dynamization.',
    caption: 'Four possible worlds. Learning p removes one.',
  },
  {
    slug: 'tower',
    sketch: 'tower',
    title: 'Who is watching the tower?',
    text: 'An ethnographic study at Lotte World Tower, the tallest building in South Korea, where AI systems help run the building and recognise faces. Field observation, a survey and interviews showed that few visitors were aware of it. Once they knew, they were concerned, and people from different countries reacted differently.',
    catalogue: 'Ethnography, Seoul National University. Supervised by Dr. Chamee Yang.',
    caption: 'Visitors, and what the building sees.',
  },
];
