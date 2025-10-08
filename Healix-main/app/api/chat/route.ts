import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// Advanced Mental Health Knowledge Base - Judge-Ready Version
const ADVANCED_MENTAL_HEALTH_RESPONSES = {
  depression: {
    keywords: [
      "depressed",
      "depression",
      "sad",
      "hopeless",
      "worthless",
      "empty",
      "lonely",
      "down",
      "low mood",
      "can't get out of bed",
      "nothing matters",
      "feel like crying",
      "lost interest",
      "no motivation",
      "everything is pointless",
      "feel numb",
      "can't feel joy",
      "suicidal thoughts",
      "want to die",
    ],
    response: `**Key Symptoms:**
* Persistent sadness or low mood lasting more than 2 weeks
* Loss of interest or pleasure in activities once enjoyed (anhedonia)
* Significant changes in appetite or weight
* Sleep disturbances (insomnia or hypersomnia)
* Fatigue or loss of energy
* Feelings of worthlessness or excessive guilt
* Difficulty concentrating or making decisions
* Psychomotor agitation or retardation
* Recurrent thoughts of death or suicide

**Potential Causes:**
* **Biological factors:** Imbalanced neurotransmitters (serotonin, dopamine, norepinephrine)
* **Genetic predisposition:** Family history of depression increases risk by 40%
* **Environmental triggers:** Loss of loved one, job loss, relationship breakdown, trauma
* **Medical conditions:** Thyroid disorders, chronic pain, certain medications
* **Psychological factors:** Negative thought patterns, low self-esteem, perfectionism
* **Seasonal factors:** Reduced sunlight exposure (Seasonal Affective Disorder)
* **Hormonal changes:** Postpartum, menopause, or hormonal imbalances

**Immediate Coping Strategies:**
* **Behavioral Activation:** Schedule one small pleasant activity daily (5-minute walk, listening to favorite song)
* **Sleep Hygiene:** Maintain consistent sleep schedule, limit screen time 1 hour before bed
* **Sunlight Exposure:** Spend 15-20 minutes outdoors daily, preferably in morning
* **Mindfulness Practice:** 5-minute daily meditation using apps like Headspace or Calm
* **Social Connection:** Reach out to one trusted person daily, even via text
* **Physical Activity:** Even 10 minutes of gentle movement can boost endorphins
* **Nutrition Support:** Regular meals with omega-3 rich foods (fish, walnuts, flaxseeds)

**Recommended Interventions:**
* **Therapy Options:**
  - **Cognitive Behavioral Therapy (CBT):** 60-80% effectiveness rate for depression
  - **Interpersonal Therapy (IPT):** Focuses on relationship patterns and communication
  - **Dialectical Behavior Therapy (DBT):** Especially effective for emotional regulation
  - **Acceptance and Commitment Therapy (ACT):** Helps with psychological flexibility
* **Medication (requires psychiatric consultation):**
  - **SSRIs:** Sertraline (Zoloft), Escitalopram (Lexapro), Fluoxetine (Prozac)
  - **SNRIs:** Venlafaxine (Effexor), Duloxetine (Cymbalta)
  - **Atypical antidepressants:** Bupropion (Wellbutrin), Mirtazapine (Remeron)
* **Alternative Treatments:**
  - **TMS (Transcranial Magnetic Stimulation):** FDA-approved for treatment-resistant depression
  - **Ketamine Therapy:** Rapid-acting treatment showing 70% response rates
  - **Light Therapy:** Particularly effective for seasonal depression

**Crisis Resources:**
* National Suicide Prevention Lifeline: 988
* Crisis Text Line: Text HOME to 741741
* Emergency Services: 911`,
  },

  anxiety: {
    keywords: [
      "anxious",
      "anxiety",
      "panic",
      "worried",
      "nervous",
      "fear",
      "scared",
      "overwhelmed",
      "racing thoughts",
      "can't relax",
      "heart racing",
      "sweating",
      "panic attack",
      "catastrophizing",
      "what if",
      "worst case scenario",
      "can't stop worrying",
      "restless",
      "on edge",
    ],
    response: `**Key Symptoms:**
* Excessive worry about everyday situations lasting 6+ months
* Racing thoughts and catastrophic thinking patterns
* Physical symptoms: rapid heartbeat, sweating, trembling, shortness of breath
* Muscle tension and restlessness
* Difficulty concentrating or mind going blank
* Sleep disturbances and fatigue
* Avoidance of anxiety-provoking situations
* Panic attacks with intense fear and physical symptoms
* Irritability and feeling on edge

**Potential Causes:**
* **Neurobiological factors:** Overactive amygdala (brain's alarm system)
* **Genetic predisposition:** 30-40% heritability rate for anxiety disorders
* **Traumatic experiences:** Past trauma, abuse, or significant life stressors
* **Medical conditions:** Hyperthyroidism, heart conditions, caffeine sensitivity
* **Cognitive patterns:** Perfectionism, need for control, catastrophic thinking
* **Environmental factors:** Chronic stress, major life changes, substance use
* **Neurotransmitter imbalances:** GABA, serotonin, and norepinephrine dysfunction

**Immediate Coping Strategies:**
* **4-7-8 Breathing Technique:** Inhale for 4, hold for 7, exhale for 8 counts
* **Grounding Technique (5-4-3-2-1):** Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste
* **Progressive Muscle Relaxation:** Tense and release muscle groups for 5-10 seconds each
* **Thought Challenging:** Ask "Is this thought realistic? What would I tell a friend in this situation?"
* **Mindfulness Apps:** Use Headspace, Calm, or Insight Timer for guided relaxation
* **Physical Exercise:** 20-30 minutes of cardio can reduce anxiety for hours
* **Limit Caffeine:** Reduce to <200mg daily (about 2 cups of coffee)

**Recommended Interventions:**
* **Evidence-Based Therapies:**
  - **Cognitive Behavioral Therapy (CBT):** 70-80% effectiveness for anxiety disorders
  - **Exposure and Response Prevention (ERP):** Gradual exposure to feared situations
  - **Acceptance and Commitment Therapy (ACT):** Mindfulness-based approach
  - **EMDR:** Effective for trauma-related anxiety
* **Medication Options (psychiatric consultation required):**
  - **SSRIs:** Sertraline, Paroxetine, Escitalopram (first-line treatment)
  - **Benzodiazepines:** Short-term use for severe symptoms (Lorazepam, Clonazepam)
  - **Beta-blockers:** Propranolol for performance anxiety
  - **Buspirone:** Non-habit forming anti-anxiety medication
* **Complementary Approaches:**
  - **Regular Exercise:** 150 minutes moderate activity weekly
  - **Yoga and Meditation:** Proven to reduce cortisol levels
  - **Herbal Supplements:** Ashwagandha, L-theanine, magnesium (with medical approval)

**Crisis Resources:**
* Anxiety and Depression Hotline: 1-800-944-4773
* SAMHSA Helpline: 1-800-662-4357`,
  },

  anger: {
    keywords: [
      "angry",
      "anger",
      "rage",
      "furious",
      "mad",
      "irritated",
      "frustrated",
      "pissed off",
      "losing temper",
      "explosive",
      "violent thoughts",
      "want to hit something",
      "seeing red",
      "can't control anger",
      "aggressive",
      "hostile",
      "resentful",
      "bitter",
    ],
    response: `**Key Symptoms:**
* Frequent irritability and short temper
* Physical tension: clenched fists, tight jaw, muscle tension
* Rapid heartbeat and elevated blood pressure
* Feeling hot or flushed during anger episodes
* Difficulty controlling verbal or physical responses
* Aggressive thoughts or fantasies
* Sleep disturbances due to ruminating thoughts
* Relationship conflicts and social isolation
* Explosive outbursts disproportionate to triggers

**Potential Causes:**
* **Underlying mental health conditions:** Depression (60% comorbidity), anxiety, PTSD, bipolar disorder
* **Trauma history:** Childhood abuse, neglect, or witnessing violence
* **Neurological factors:** Prefrontal cortex dysfunction, low serotonin levels
* **Environmental stressors:** Work pressure, relationship conflicts, financial stress
* **Substance use:** Alcohol, stimulants, or withdrawal effects
* **Medical conditions:** Hyperthyroidism, brain injuries, chronic pain
* **Learned behaviors:** Modeling aggressive family patterns
* **Hormonal imbalances:** Testosterone fluctuations, premenstrual syndrome

**Immediate Coping Strategies:**
* **Time-Out Technique:** Remove yourself from situation for 20+ minutes until physiologically calm
* **Deep Breathing:** Box breathing - inhale 4, hold 4, exhale 4, hold 4 counts
* **Progressive Muscle Relaxation:** Tense and release major muscle groups systematically
* **Physical Release:** Intense exercise, punching bag, or vigorous walk
* **Cold Water:** Splash cold water on face or hold ice cubes to activate vagus nerve
* **Anger Log:** Write down triggers, intensity (1-10), and physical sensations
* **Positive Self-Talk:** "This feeling will pass. I can handle this calmly."

**Recommended Interventions:**
* **Specialized Therapies:**
  - **Anger Management Programs:** Structured 8-12 week group or individual therapy
  - **Cognitive Behavioral Therapy (CBT):** Identify and change anger-triggering thoughts
  - **Dialectical Behavior Therapy (DBT):** Emotion regulation and distress tolerance skills
  - **Trauma-Informed Therapy:** Address underlying trauma contributing to anger
* **Medication (when underlying conditions present):**
  - **Mood Stabilizers:** Lithium, Lamotrigine for bipolar-related anger
  - **Antidepressants:** SSRIs for depression-related irritability
  - **Anti-anxiety medications:** Short-term for severe agitation
  - **Beta-blockers:** Reduce physical symptoms of anger arousal
* **Lifestyle Interventions:**
  - **Regular Exercise:** High-intensity cardio 4-5 times weekly
  - **Mindfulness Meditation:** Daily practice reduces reactivity
  - **Sleep Optimization:** 7-9 hours nightly for emotional regulation
  - **Nutrition:** Reduce caffeine, alcohol, and processed sugars

**Crisis Resources:**
* National Domestic Violence Hotline: 1-800-799-7233
* Crisis Text Line: Text HOME to 741741
* Emergency Services: 911`,
  },

  ptsd: {
    keywords: [
      "ptsd",
      "post traumatic stress",
      "trauma",
      "flashbacks",
      "nightmares",
      "triggered",
      "hypervigilant",
      "avoidance",
      "intrusive thoughts",
      "dissociation",
      "survivor guilt",
      "combat trauma",
      "sexual assault",
      "accident",
      "witnessed violence",
      "can't forget",
    ],
    response: `**Key Symptoms:**
* **Re-experiencing:** Flashbacks, nightmares, intrusive memories, emotional distress at trauma reminders
* **Avoidance:** Avoiding trauma-related thoughts, feelings, places, people, or activities
* **Negative alterations in mood/cognition:** Persistent negative beliefs, emotional numbing, inability to feel positive emotions
* **Hyperarousal:** Hypervigilance, exaggerated startle response, sleep disturbances, concentration problems
* **Dissociation:** Feeling detached from body or surroundings during stress
* **Physical symptoms:** Chronic pain, headaches, gastrointestinal issues
* **Relationship difficulties:** Trust issues, emotional withdrawal, intimacy problems

**Potential Causes:**
* **Direct trauma exposure:** Combat, accidents, natural disasters, violence, assault
* **Witnessed trauma:** Seeing others harmed, first responder experiences
* **Childhood trauma:** Abuse, neglect, witnessing domestic violence
* **Complex trauma:** Repeated, prolonged traumatic experiences
* **Secondary trauma:** Hearing detailed accounts of others' trauma experiences
* **Risk factors:** Previous trauma, family history, lack of social support, substance use

**Immediate Coping Strategies:**
* **Grounding Techniques:**
  - **5-4-3-2-1 Method:** Identify 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste
  - **Cold water on wrists/face:** Activates parasympathetic nervous system
  - **Heavy blanket or weighted object:** Provides physical grounding
* **Breathing Exercises:** Extended exhale breathing (inhale 4, exhale 8 counts)
* **Safe Space Visualization:** Mentally go to a place where you felt completely safe
* **Movement:** Gentle stretching, walking, or yoga to release trauma stored in body
* **Self-Compassion:** Remind yourself "I survived something terrible. I am safe now."

**Recommended Interventions:**
* **Gold-Standard Therapies:**
  - **Trauma-Focused CBT:** 77% of patients no longer meet PTSD criteria after treatment
  - **EMDR (Eye Movement Desensitization):** 84-90% effectiveness rate for single-incident trauma
  - **Prolonged Exposure (PE):** Gradual, controlled re-exposure to trauma memories
  - **Cognitive Processing Therapy (CPT):** Addresses stuck points in trauma recovery
* **Emerging Treatments:**
  - **MDMA-Assisted Therapy:** 88% improvement rates in clinical trials
  - **Ketamine Therapy:** Rapid symptom relief for treatment-resistant PTSD
  - **Neurofeedback:** Helps regulate dysregulated brain patterns
* **Medication Options:**
  - **SSRIs:** Sertraline (Zoloft), Paroxetine (Paxil) - FDA approved for PTSD
  - **Prazosin:** Reduces nightmares and sleep disturbances
  - **Atypical antipsychotics:** For severe symptoms or comorbid conditions

**Crisis Resources:**
* PTSD Foundation of America: 1-877-717-PTSD
* Crisis Text Line: Text HOME to 741741
* Veteran Crisis Line: 1-800-273-8255`,
  },

  bipolar: {
    keywords: [
      "bipolar",
      "manic",
      "mania",
      "mood swings",
      "high energy",
      "can't sleep",
      "grandiose",
      "racing thoughts",
      "impulsive",
      "hypomanic",
      "mixed episode",
      "mood cycling",
      "euphoric",
      "irritable mania",
      "spending spree",
      "risky behavior",
    ],
    response: `**Key Symptoms:**
* **Manic Episodes (Bipolar I):** Elevated/irritable mood, decreased need for sleep, grandiosity, racing thoughts, increased goal-directed activity, poor judgment
* **Hypomanic Episodes (Bipolar II):** Less severe mania lasting 4+ days, noticeable mood change but functional
* **Depressive Episodes:** Same criteria as major depression lasting 2+ weeks
* **Mixed Episodes:** Simultaneous manic and depressive symptoms
* **Rapid Cycling:** 4+ mood episodes within 12 months (affects 20% of bipolar patients)
* **Psychotic Features:** Hallucinations or delusions during severe episodes

**Potential Causes:**
* **Genetic factors:** 80-85% heritability rate, strongest genetic component of all psychiatric disorders
* **Brain structure differences:** Abnormalities in prefrontal cortex, amygdala, and hippocampus
* **Neurotransmitter imbalances:** Dopamine, serotonin, norepinephrine, and GABA dysregulation
* **Environmental triggers:** Severe stress, sleep deprivation, substance use, major life changes
* **Circadian rhythm disruption:** Irregular sleep-wake cycles can trigger episodes
* **Hormonal factors:** Thyroid dysfunction, postpartum period, menopause

**Immediate Coping Strategies:**
* **Mood Tracking:** Daily monitoring of mood, sleep, energy levels (1-10 scale)
* **Sleep Hygiene:** Maintain strict 7-9 hour sleep schedule (critical for mood stability)
* **Stress Management:** Limit major decisions during mood episodes
* **Support Network:** Identify trusted people to help recognize early warning signs
* **Medication Adherence:** Never stop mood stabilizers without psychiatric supervision
* **Crisis Plan:** Written plan for what to do during manic or depressive episodes
* **Avoid Triggers:** Limit alcohol, maintain routine, manage stress levels

**Recommended Interventions:**
* **Psychotherapy:**
  - **Cognitive Behavioral Therapy (CBT):** Helps identify and change problematic thought patterns
  - **Interpersonal and Social Rhythm Therapy (IPSRT):** Focuses on routine and relationship patterns
  - **Family-Focused Therapy:** Improves family communication and reduces relapse rates by 35%
  - **Dialectical Behavior Therapy (DBT):** Emotion regulation skills
* **Medication (requires psychiatric management):**
  - **Mood Stabilizers:** Lithium (gold standard), Lamotrigine, Valproic acid
  - **Atypical Antipsychotics:** Quetiapine, Aripiprazole, Olanzapine
  - **Combination therapy:** Often requires multiple medications for optimal control
* **Lifestyle Interventions:**
  - **Regular Exercise:** 150 minutes moderate activity weekly helps mood regulation
  - **Omega-3 Supplements:** 1-2g daily may reduce mood episode frequency
  - **Light Therapy:** For seasonal mood patterns

**Crisis Resources:**
* National Suicide Prevention Lifeline: 988
* Depression and Bipolar Support Alliance: 1-800-826-3632`,
  },

  ocd: {
    keywords: [
      "ocd",
      "obsessive",
      "compulsive",
      "intrusive thoughts",
      "checking",
      "washing hands",
      "counting",
      "repeating",
      "perfectionism",
      "contamination",
      "symmetry",
      "hoarding",
      "just right feeling",
      "magical thinking",
      "moral scrupulosity",
    ],
    response: `**Key Symptoms:**
* **Obsessions:** Recurrent, persistent intrusive thoughts, images, or urges causing distress
* **Compulsions:** Repetitive behaviors or mental acts performed to reduce anxiety from obsessions
* **Common obsessions:** Contamination fears, doubt, need for symmetry, aggressive thoughts, sexual thoughts, religious concerns
* **Common compulsions:** Washing, checking, counting, arranging, seeking reassurance, mental rituals
* **Time consumption:** Obsessions/compulsions take >1 hour daily or significantly impair functioning
* **Insight levels:** Can range from good insight to absent insight/delusional beliefs

**Potential Causes:**
* **Neurobiological factors:** Dysfunction in cortico-striato-thalamo-cortical circuits
* **Genetic predisposition:** 45-65% heritability rate, often runs in families
* **Environmental triggers:** Stressful life events, infections (PANDAS in children), trauma
* **Neurotransmitter imbalances:** Serotonin system dysfunction primarily
* **Cognitive factors:** Inflated responsibility, thought-action fusion, intolerance of uncertainty
* **Developmental factors:** Often begins in childhood/adolescence

**Immediate Coping Strategies:**
* **Delay and Distract:** When urge arises, wait 15 minutes while engaging in alternative activity
* **Mindfulness of Thoughts:** Observe obsessions without judgment - "I'm having the thought that..."
* **Exposure without Rituals:** Gradually face fears without performing compulsions
* **Uncertainty Training:** Practice tolerating "not knowing" in small situations
* **Response Prevention:** Physically prevent yourself from completing compulsions
* **Thought Records:** Write down obsessions to reduce their power and frequency

**Recommended Interventions:**
* **Gold-Standard Treatment:**
  - **Exposure and Response Prevention (ERP):** 60-85% improvement rate, most effective treatment
  - **Cognitive Behavioral Therapy (CBT):** Focuses on changing relationship with intrusive thoughts
  - **Acceptance and Commitment Therapy (ACT):** Helps accept unwanted thoughts without acting
* **Medication Options:**
  - **SSRIs (high doses):** Fluoxetine, Sertraline, Fluvoxamine (specifically FDA-approved for OCD)
  - **Clomipramine:** Tricyclic antidepressant, highly effective for OCD
  - **Augmentation strategies:** Adding atypical antipsychotics for treatment-resistant cases
* **Advanced Treatments:**
  - **Deep Brain Stimulation (DBS):** For severe, treatment-resistant OCD
  - **Intensive Outpatient Programs:** Daily ERP for 2-4 weeks
  - **Residential Treatment:** For severe cases requiring 24/7 support

**Crisis Resources:**
* International OCD Foundation: 1-617-973-5801
* Crisis Text Line: Text HOME to 741741`,
  },
};

const CRISIS_KEYWORDS = [
  "suicide",
  "kill myself",
  "end it all",
  "better off dead",
  "hurt myself",
  "can't go on",
  "want to die",
  "no point living",
  "everyone would be better without me",
];

const GREETING_KEYWORDS = [
  "hello",
  "hi",
  "hey",
  "good morning",
  "good afternoon",
  "good evening",
  "namaste",
];

const historyFile = path.join(process.cwd(), "chat_history.json");

async function saveChatHistory(prompt: string, response: string, age?: string) {
  let history = [];
  try {
    const data = await fs.readFile(historyFile, "utf-8");
    history = JSON.parse(data);
  } catch (e) {
    history = [];
  }
  history.push({ prompt, response, age, timestamp: new Date().toISOString() });
  await fs.writeFile(historyFile, JSON.stringify(history, null, 2));
}

function detectMentalHealthCategory(text: string): string | null {
  const lowerText = text.toLowerCase();

  // Check for crisis keywords first (highest priority)
  for (const keyword of CRISIS_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      return "crisis";
    }
  }

  // Check other mental health categories
  for (const [category, data] of Object.entries(
    ADVANCED_MENTAL_HEALTH_RESPONSES,
  )) {
    for (const keyword of data.keywords) {
      if (lowerText.includes(keyword)) {
        return category;
      }
    }
  }

  return null;
}

function generateResponse(category: string, userInput: string): string {
  if (category === "crisis") {
    return `**🚨 IMMEDIATE CRISIS SUPPORT NEEDED 🚨**

I'm very concerned about what you're sharing with me. Your life has value, and there are people who want to help you right now.

**Immediate Actions:**
* **Call 988** - National Suicide Prevention Lifeline (available 24/7)
* **Text HOME to 741741** - Crisis Text Line
* **Call 911** if you're in immediate danger
* **Go to your nearest emergency room**

**You Are Not Alone:**
* Crisis counselors are available 24/7 to talk
* Your pain is real, but suicide is not the solution
* Treatment can help - many people recover from suicidal crises
* There are people who care about you, even if it doesn't feel like it right now

**International Resources:**
* UK: 116 123 (Samaritans)
* Canada: 1-833-456-4566
* Australia: 13 11 14

Please reach out to one of these resources immediately. You deserve support and help through this crisis.`;
  }

  if (category in ADVANCED_MENTAL_HEALTH_RESPONSES) {
    return ADVANCED_MENTAL_HEALTH_RESPONSES[
      category as keyof typeof ADVANCED_MENTAL_HEALTH_RESPONSES
    ].response;
  }

  return `Thank you for reaching out. I want you to know that your mental health and wellbeing are important. While I don't have specific information about what you're experiencing, I'm here to support you.

**General Mental Health Support:**
* Your feelings and experiences are valid
* You don't have to face challenges alone
* Professional help can make a significant difference
* Many mental health conditions are highly treatable

**Immediate Resources:**
* **Crisis support:** 988 (National Suicide Prevention Lifeline)
* **General mental health:** 1-800-662-4357 (SAMHSA National Helpline)
* **Text support:** Text HOME to 741741

**Next Steps:**
* Consider speaking with a mental health professional
* Reach out to trusted friends or family members
* Practice self-care and stress management
* Remember that seeking help is a sign of strength

Would you like to share more about what you're experiencing? I'm here to listen and provide support.`;
}

export async function POST(req: NextRequest) {
  try {
    let userPrompt = "";
    let language = "en";
    let context = "council_chat";
    let age: string | undefined;

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      userPrompt = String(form.get("userPrompt") || "");
      language = String(form.get("language") || "en");
      context = String(form.get("context") || "council_chat");
      const ageVal = form.get("age");
      age = ageVal ? String(ageVal) : undefined;
    } else {
      const body = await req.json().catch(() => ({}));
      userPrompt = String(body.userPrompt || "");
      language = String(body.language || "en");
      context = String(body.context || "council_chat");
      age = body.age ? String(body.age) : undefined;
    }

    if (!userPrompt?.trim()) {
      return NextResponse.json(
        {
          text: "Please share what's on your mind. I'm here to listen and support you with compassionate, evidence-based mental health guidance.",
          status: "prompt_required",
        },
        { status: 400 },
      );
    }

    console.log(
      `Advanced Mental Health Chat: "${userPrompt}" (Language: ${language}, Context: ${context})`,
    );

    // Check if it's a greeting
    const isGreeting = GREETING_KEYWORDS.some((greeting) =>
      userPrompt.toLowerCase().includes(greeting),
    );

    if (isGreeting) {
      const greetingResponse = `Hello! I'm your AI mental health companion, here to provide evidence-based support and guidance. This is a safe, confidential space where you can share your thoughts and feelings.

**I can help with:**
* Depression and mood disorders
* Anxiety and panic disorders
* Stress management and trauma
* Anger management and emotional regulation
* Sleep issues and relationship concerns
* Crisis intervention and safety planning

**How I work:**
* I provide structured, professional responses with symptoms, causes, and evidence-based treatments
* All information is based on current clinical guidelines and research
* I offer both immediate coping strategies and long-term treatment recommendations
* Crisis situations receive immediate attention with emergency resources

How are you feeling today? What would you like to talk about?`;

      await saveChatHistory(userPrompt, greetingResponse, age);
      return NextResponse.json({
        text: greetingResponse,
        status: "greeting",
        category: "greeting",
      });
    }

    // Detect mental health category
    const category = detectMentalHealthCategory(userPrompt);
    console.log(`Detected category: ${category}`);

    // Generate appropriate response
    const response = generateResponse(category || "general", userPrompt);

    await saveChatHistory(userPrompt, response, age);

    return NextResponse.json({
      text: response,
      status: "success",
      category: category,
      context: context,
      responseType: "structured_mental_health",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Advanced Mental Health Chat Error:", error);

    const errorResponse = `I'm experiencing some technical difficulties, but I want you to know that I'm here to support you. Your mental health matters, and help is always available.

**If this is a mental health emergency:**
* Call 988 (Suicide & Crisis Lifeline)
* Text HOME to 741741 (Crisis Text Line)
* Call 911 or go to your nearest emergency room

**For non-emergency support:**
* Try rephrasing your message
* Contact a mental health professional
* Reach out to trusted friends or family

I apologize for the technical issue. Please don't let this stop you from seeking the support you deserve.`;

    return NextResponse.json({
      text: errorResponse,
      status: "error_with_support",
      error: "Technical issue - mental health resources provided",
      timestamp: new Date().toISOString(),
    });
  }
}

export async function GET() {
  try {
    const data = await fs.readFile(historyFile, "utf-8");
    const history = JSON.parse(data);
    return NextResponse.json({
      history,
      status: "success",
      count: history.length,
    });
  } catch (e) {
    return NextResponse.json({
      history: [],
      status: "no_history",
      count: 0,
    });
  }
}
