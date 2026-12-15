// What does not change between languages: order, drawing, links, original abstracts.

export interface Work {
  slug: string;
  sketch: string;
  featured: boolean;
  links?: { label: string; href: string }[];
  abstract: { title: string; text: string };
}

export const works: Work[] = [
  {
    slug: 'distillation',
    sketch: 'distill',
    featured: true,
    abstract: {
      title: 'Examining the Learning Wiggle Room View of Knowledge Distillation',
      text: 'A distilled student (KD) consistently outperforms an architecturally identical student trained from hard labels (CE), even though it has the capacity to represent the stronger solution and sees the same training data. This is an asymmetry between representing a solution and discovering it. We test the hypothesis that distillation wins by preserving learning "wiggle room", which we interpret as the spectral slack of weight matrices and measure using effective rank. Across paired Pythia-70M and ViT-tiny students we find that distilled trajectories carry higher weight effective rank. Additionally, a ViT temperature sweep shows that the effective rank of weights and gradients, as well as accuracy increase monotonically with target softness. Causally, however, we find that wiggle room is necessary but not sufficient. Heavily constraining a student’s weight rank erases the KD advantage, but enforcing higher rank in CE training via spectral regularization does not affect accuracy. We conclude that weight-space wiggle room is not the cause of distillation’s gain but the necessary channel through which the denser teacher signal is exploited.',
    },
  },
  {
    slug: 'symmetry',
    sketch: 'platonic',
    featured: true,
    abstract: {
      title: 'Take a Chill Pill: Relaxing Platonic Transformers under Imperfect Symmetry',
      text: 'Exact equivariance is a powerful inductive bias, but it can be too rigid when the imposed symmetry only approximately matches the data, the optimization problem, or the finite symmetry group used by the architecture. We study this tension in Platonic Transformers, which enforce equivariance by tying linear weights across a finite group of reference frames. We compare three relaxation strategies: initializing from an equivariant model and then freeing the weights, template mixing between multiple equivariant kernels, and an auxiliary residual branch added to the exact equivariant path. Across CIFAR-10, ScanObjectNN, and QM9, template mixing provides the most consistent evidence of benefit: it improves CIFAR-10 in all three paired seeds and shows smaller, non-significant gains on QM9, while not improving ScanObjectNN. Auxiliary residual relaxation is promising on 50-epoch QM9 but remains underpowered and inconclusive, and equivariant initialization mostly shows that unconstrained fine-tuning can quickly break equivariance without reliably improving performance. Our results suggest that relaxing equivariance can help, but only when the relaxation is structured and matched to the dataset.',
    },
  },
  {
    slug: 'gepa',
    sketch: 'stopping',
    featured: true,
    abstract: {
      title: 'GEPA with three seeds: a reproduction and extensions on retrieval benchmarks',
      text: 'GEPA is a prompt optimiser that rewrites the prompts of LLM programs by reflecting on execution traces and textual feedback, and is reported to outperform both MIPROv2 and reinforcement learning with GRPO. Every result in the paper, however, comes from a single run. We reproduce the open-weight evaluation of GEPA with the authors’ released code, running every cell with three seeds instead of one. GEPA’s scores reproduce within run-to-run variability on all five open benchmarks, and so do its large gains over the unoptimised program on HotpotQA and HoVer, the two multi-hop retrieval benchmarks (+21.7 and +13.9 points, against +20.0 and +17.0 in the paper). Some of the paper’s claims, however, do not hold across seeds. MIPROv2 scores higher than reported on four of the five benchmarks, so GEPA’s average lead over it shrinks from 6.3 to 0.5 points, and the advantage of GEPA’s Pareto-based candidate selection over its alternatives shrinks from about 6 points to between 0.8 and 2.6. In further extensions, we find that on HotpotQA about three quarters of GEPA’s gain comes from shorter answers that exact match rewards, not from finding the answer more often, whereas on HoVer it comes from the later search queries. About 90% of GEPA’s budget goes to validation, and stopping a run early saves a quarter of its rollouts at a cost of under half a point. Finally, the prompts optimised with BM25 keep 88 to 94% of their gain with a dense E5 retriever. Single-run comparisons of prompt optimisers should therefore be read with caution.',
    },
  },
  {
    slug: 'pretraining',
    sketch: 'filter',
    featured: true,
    abstract: {
      title: 'Towards Safer Pretraining: Analyzing and Filtering Harmful Content in Webscale Datasets for Responsible LLMs',
      text: 'Large language models rely on massive web corpora that inevitably contain harmful content. Mendu et al. (2025) address this problem by proposing a three-dimensional taxonomy (Safe/Topical/Toxic) and introducing two moderation tools: the Topical and Toxic Prompt (TTP) and HarmFormer. We reproduce their key evaluations on TTP-Eval and the OpenAI Moderation dataset, benchmark against Perspective API and Llama Guard, and replicate their prevalence analysis on Common Crawl, C4, and FineWeb at reduced scale due to compute constraints. We also reproduce HAVOC/RTP generation-side leakage trends using a representative prompt subset, and extend the work with a robustness study under adversarial perturbations. Quantitative deviations from the original results are mainly explained by subsampling (prevalence, HAVOC/RTP) and by model/API drift and provider-side safety filtering for LLM-backed classifiers. Finally, we estimate the environmental impact of our experiments in terms of token count, energy use and carbon emissions.',
    },
  },
  {
    slug: 'thesis',
    sketch: 'thesis',
    featured: true,
    links: [
      {
        label: 'Thesis',
        href: 'https://github.com/slawmecz/link-prediction-thesis/blob/main/Pre_Informed_Training_in_Link_Prediction_Meczynski_2025.pdf',
      },
      { label: 'Code', href: 'https://github.com/slawmecz/link-prediction-thesis' },
    ],
    abstract: {
      title: 'Enhancing link prediction with pre-informed model training',
      text: 'Knowledge Graphs (KG) represent a network of real-world entities and relationships between them. They enable a wide variety of applications, such as question answering and information retrieval. There exists a variety of KG embeddings. Given an incomplete knowledge graph, these machine learning models are used to predict missing edges. The prediction happens by asking the model to which node T it would connect a new edge with a label R if it starts at a node H. In this work, we investigate whether such a model could benefit from knowing the labels of the edges that will likely be asked for, especially in the first stages of the training. This involves two approaches: extending the training set and manipulating the loss function. Both strategies make use of a Recommender System that uses a trie-based method called SchemaTree. The results show that the model converges faster during the initial stages of training, but does not outperform the baseline by the end.',
    },
  },
  {
    slug: 'recommendation',
    sketch: 'catalogue',
    featured: true,
    links: [{ label: 'Code', href: 'https://github.com/slawmecz/rec_sys_cosette_marius' }],
    abstract: {
      title: 'Generative recommendation with COSETTE and MARIUS: a reproduction and extension',
      text: 'Generative recommendation replaces similarity-based ranking with the autoregressive generation of discrete item identifiers (short code sequences that stand in for items). Lepage et al. argue that generative models have trailed well-tuned identifier-based baselines for two reasons, a tokeniser trained without collaborative signal and an inefficient encoder-decoder, and they close the gap with COSETTE, a contrastive tokeniser (it gives co-occurring items similar codes), and MARIUS, a generative model that separates modelling the user’s history from decoding the next item’s codes. We reproduce their study on the Amazon Beauty and Sports benchmarks and extend it to a large Amazon-2023 dataset, Arts Crafts and Sewing, with roughly 90,000 items. The headline ranking reproduces only at scale: a faithful SASRec++ outperforms MARIUS on the small 2014 data, while on Arts MARIUS holds a small but significant Recall@10 advantage (Holm-corrected for multiple comparisons, p = 0.032). We then ask how the two paradigms differ beyond accuracy. MARIUS produces individual lists that are about as diverse as the baseline, yet it reaches far fewer distinct catalogue items in aggregate (40 against 59 percent coverage on Arts). With an exact full-catalogue scoring oracle (we score every catalogue item directly under the model, using no ground-truth information) we trace this concentration to the trained model’s ranking rather than to the beam search or the tokeniser. Interventions at training time and at re-ranking all trade accuracy for coverage without lifting this ceiling; distilling the baseline’s ranking into MARIUS spreads exposure widely but ranks the true targets no higher. We release all code and artefacts.',
    },
  },
  {
    slug: 'sentence',
    sketch: 'sentence',
    featured: false,
    abstract: {
      title: 'Sentence-Level analysis of NERC, Topic, and Sentiment: A quantitative and qualitative NLP Study',
      text: 'This project is a sentence-level analysis of three basic Natural Language Processing (NLP) tasks: Named Entity Recognition (NER), Sentiment Analysis, and Topic Classification. For each task we evaluated both Machine Learning (ML) models as well as rule-based systems. For the datasets we performed feature engineering, and, using quantitative and qualitative methods, evaluated the performance. The results are that ML based approaches perform well when the training set is in the area of the test set, while rule-based approaches offer better generalization but struggle with specific domains. We conclude that improving performance could be done by data balancing, feature enrichment, and more advanced and pre-tuned models.',
    },
  },
  {
    slug: 'gesture',
    sketch: 'gesture',
    featured: false,
    abstract: {
      title: 'Comparative Analysis of Preprocessing Methods in Gesture Recognition',
      text: 'This project explores the impact of preprocessing methods on hand gesture recognition (HGR). The main objective is to enhance the classification of 3 gestures. The main problem is to improve feature extraction and overcome different lighting confusions, noise, occlusion, and many more. We implemented and evaluated three types of filters on a gesture dataset, as well as Support Vector Machines (SVM) measuring their effect on accuracy, precision, recall, F1-score, and learning curves. We tested different hyperparameters in order to optimize the recognition. The results show that the weighted moving average filter achieved the highest accuracy. The confusion matrix analysis resulted in the finding that each filter has a tendency to misclassify certain gestures, providing insights into areas for optimization. Also, the use of SVM increased the accuracy of all filters. The results highlight the critical role of preprocessing methods for HGR, especially the hyperparameter selection and the use of certain filters.',
    },
  },
  {
    slug: 'logic',
    sketch: 'logic',
    featured: false,
    abstract: {
      title: 'Solving the Omniscience Problem of Ideal Agents in Doxastic Logic by the Incorporation of Rational Inquiry and Dynamization',
      text: 'Doxastic Logic and its applications are topics of a variety of research. There are, however, some concepts within this field that are perceived as unrealistic or paradoxical. They challenge the very foundations of our understanding of logic itself. One of those concepts is the problem of the ideal agents’ omniscience, which is being scrutinized by many scientists. In this paper, we analyze two potential solutions to the problem as well as compare them. The first approach makes agents more rational by adding the process of inquiry. The second approach dynamizes the system by adding a dynamic component to the semantics. The solutions are chosen among others because of their applicability and efficiency.',
    },
  },
  {
    slug: 'voice',
    sketch: 'voice',
    featured: false,
    abstract: {
      title: 'How Effective Are Convolutional Neural Networks with Various Hyperparameters in Differentiating AI-generated Speech from Real Human Speech?',
      text: 'This project investigates the effectiveness of Convolutional Neural Networks (CNNs) with varying hyperparameters in discerning AI-generated speech from authentic human speech. We construct a baseline CNN model, employing convolutional, max pooling, flattening, and dense layers to extract and analyze spectrogram features. We investigate the impact of L1 and L2 regularization techniques on model performance, alongside the influence of integrating RGB color channels into the neural network architecture. Despite achieving high training accuracy on validation data (98%), testing on unseen voices showcases a lower accuracy, nevertheless, still indicating its ability to generalize to novel data. Our findings underscore the potential of CNN-based models in detecting deepfake audio and highlight areas for further research in detection capabilities for AI-generated audio.',
    },
  },
  {
    slug: 'tower',
    sketch: 'tower',
    featured: false,
    abstract: {
      title: 'AI-Driven Systems in Seoul’s Skyscrapers: Exploring Visitors Awareness and Privacy Concerns',
      text: 'This ethnographic study investigates the use of AI-driven management systems in public spaces, focusing on the Lotte World Tower, South Korea’s tallest skyscraper. With the increasing use of data-driven systems in Korean cities, this paper explores their impact on operational efficiency and sustainability. Such rapid development and introduction of AI algorithms raise ethical questions. Hence, this research addresses the privacy concerns regarding the use of such technologies, focusing on face recognition. Through literature review, field observation, a survey, and interviews, this research is an analysis of the awareness and public concerns about the integration of such systems. The findings suggest that while AI helps to maintain such buildings and to keep them safe, visitor awareness is limited and, after realizing that they are being tracked by the mentioned AI systems, they have concerns about it. Additionally, people from different backgrounds and countries react differently.',
    },
  },
];
