import Dexie from 'dexie';

// Database Schema
class TalentFlowDB extends Dexie {
  constructor() {
    super('TalentFlowDB');
    
    this.version(1).stores({
      jobs: '++id, title, slug, status, order, createdAt, updatedAt',
      candidates: '++id, name, email, stage, jobId, createdAt, updatedAt',
      candidateTimeline: '++id, candidateId, fromStage, toStage, timestamp',
      assessments: '++id, jobId, title, sections',
      assessmentResponses: '++id, assessmentId, candidateId, responses, submittedAt'
    });
  }
}

export const db = new TalentFlowDB();

// Seed data generators
const generateJobs = () => {
  const titles = [
    'Senior Frontend Developer', 'Backend Engineer', 'Full Stack Developer',
    'DevOps Engineer', 'Product Manager', 'UX Designer', 'Data Scientist',
    'Mobile Developer', 'QA Engineer', 'Technical Writer', 'Solutions Architect',
    'System Administrator', 'Security Engineer', 'Database Administrator',
    'Cloud Engineer', 'Machine Learning Engineer', 'Site Reliability Engineer',
    'Engineering Manager', 'Product Designer', 'Business Analyst',
    'Scrum Master', 'Technical Lead', 'Platform Engineer', 'Integration Specialist',
    'API Developer'
  ];
  
  const tags = [
    ['React', 'JavaScript', 'TypeScript'],
    ['Node.js', 'Python', 'REST API'],
    ['React', 'Node.js', 'MongoDB'],
    ['AWS', 'Docker', 'Kubernetes'],
    ['Strategy', 'Analytics', 'Agile'],
    ['Figma', 'Design Systems', 'User Research'],
    ['Python', 'Machine Learning', 'SQL'],
    ['React Native', 'Flutter', 'iOS'],
    ['Automation', 'Testing', 'Selenium'],
    ['Documentation', 'Technical Writing'],
    ['System Design', 'Microservices'],
    ['Linux', 'Networking', 'Security'],
    ['Cybersecurity', 'Penetration Testing'],
    ['PostgreSQL', 'MySQL', 'NoSQL'],
    ['Azure', 'GCP', 'Infrastructure'],
    ['TensorFlow', 'PyTorch', 'AI'],
    ['Monitoring', 'Incident Response'],
    ['Leadership', 'Team Management'],
    ['UI/UX', 'Prototyping', 'Research'],
    ['Requirements', 'Process Improvement']
  ];

  return titles.map((title, index) => ({
    id: index + 1,
    title,
    slug: title.toLowerCase().replace(/\s+/g, '-'),
    status: Math.random() > 0.3 ? 'active' : 'archived',
    tags: tags[index] || ['General'],
    order: index + 1,
    description: `We are looking for a ${title} to join our growing team. This is an exciting opportunity to work with cutting-edge technologies and make a real impact.`,
    requirements: [
      '3+ years of relevant experience',
      'Strong problem-solving skills',
      'Excellent communication skills',
      'Bachelor\'s degree or equivalent experience'
    ],
    createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
    updatedAt: new Date()
  }));
};

const generateCandidates = () => {
  const firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
    'Thomas', 'Sarah', 'Christopher', 'Karen', 'Charles', 'Nancy', 'Daniel', 'Lisa',
    'Matthew', 'Betty', 'Anthony', 'Helen', 'Mark', 'Sandra', 'Donald', 'Donna',
    'Steven', 'Carol', 'Paul', 'Ruth', 'Andrew', 'Sharon', 'Joshua', 'Michelle',
    'Kenneth', 'Laura', 'Kevin', 'Sarah', 'Brian', 'Kimberly', 'George', 'Deborah',
    'Timothy', 'Dorothy', 'Ronald', 'Amy', 'Edward', 'Angela', 'Jason', 'Emily'
  ];
  
  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
    'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
    'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
    'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill',
    'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell'
  ];

  const stages = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];

  return Array.from({ length: 1000 }, (_, index) => {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`;
    
    return {
      id: index + 1,
      name,
      email,
      stage: stages[Math.floor(Math.random() * stages.length)],
      jobId: Math.floor(Math.random() * 25) + 1,
      phone: `(555) ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
      experience: Math.floor(Math.random() * 10) + 1,
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'].slice(0, Math.floor(Math.random() * 5) + 1),
      createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    };
  });
};

const generateAssessments = () => {
  const questionTypes = ['single-choice', 'multi-choice', 'short-text', 'long-text', 'numeric', 'file'];
  
  const sampleQuestions = [
    {
      id: 1,
      type: 'single-choice',
      question: 'What is your preferred programming language?',
      options: ['JavaScript', 'Python', 'Java', 'C#', 'Go'],
      required: true
    },
    {
      id: 2,
      type: 'multi-choice',
      question: 'Which frameworks have you worked with?',
      options: ['React', 'Vue.js', 'Angular', 'Svelte', 'Next.js'],
      required: true
    },
    {
      id: 3,
      type: 'short-text',
      question: 'How many years of experience do you have?',
      maxLength: 50,
      required: true
    },
    {
      id: 4,
      type: 'long-text',
      question: 'Describe your most challenging project.',
      maxLength: 1000,
      required: true
    },
    {
      id: 5,
      type: 'numeric',
      question: 'What is your expected salary range (in thousands)?',
      min: 30,
      max: 200,
      required: false
    },
    {
      id: 6,
      type: 'single-choice',
      question: 'Are you comfortable with remote work?',
      options: ['Yes', 'No', 'Hybrid preferred'],
      required: true
    },
    {
      id: 7,
      type: 'multi-choice',
      question: 'Which databases have you used?',
      options: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch'],
      required: false
    },
    {
      id: 8,
      type: 'short-text',
      question: 'What is your notice period?',
      maxLength: 100,
      required: true
    },
    {
      id: 9,
      type: 'long-text',
      question: 'Why do you want to work with us?',
      maxLength: 500,
      required: true
    },
    {
      id: 10,
      type: 'numeric',
      question: 'Rate your proficiency in JavaScript (1-10)',
      min: 1,
      max: 10,
      required: true
    },
    {
      id: 11,
      type: 'file',
      question: 'Please upload your portfolio or code samples',
      acceptedTypes: ['.pdf', '.zip', '.doc'],
      required: false
    },
    {
      id: 12,
      type: 'single-choice',
      question: 'Do you have experience with cloud platforms?',
      options: ['AWS', 'Azure', 'GCP', 'No experience'],
      required: true,
      conditional: {
        showIf: { questionId: 6, answer: 'Yes' }
      }
    }
  ];

  // Create 3 assessments for different job types
  return [
    {
      id: 1,
      jobId: 1, // Senior Frontend Developer
      title: 'Frontend Developer Assessment',
      description: 'Technical assessment for frontend developers',
      sections: [
        {
          id: 1,
          title: 'Technical Skills',
          questions: sampleQuestions.slice(0, 6)
        },
        {
          id: 2,
          title: 'Experience & Background',
          questions: sampleQuestions.slice(6, 12)
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 2,
      jobId: 2, // Backend Engineer
      title: 'Backend Engineer Assessment',
      description: 'Technical assessment for backend engineers',
      sections: [
        {
          id: 1,
          title: 'Backend Technologies',
          questions: [
            { ...sampleQuestions[0], question: 'What is your preferred backend language?' },
            { ...sampleQuestions[1], question: 'Which backend frameworks have you used?', options: ['Express.js', 'FastAPI', 'Spring Boot', 'Django', 'Laravel'] },
            { ...sampleQuestions[6], question: 'Which databases have you worked with?' },
            { ...sampleQuestions[9], question: 'Rate your proficiency in API design (1-10)' }
          ]
        },
        {
          id: 2,
          title: 'System Design',
          questions: [
            { ...sampleQuestions[3], question: 'Describe how you would design a scalable user authentication system.' },
            { ...sampleQuestions[4], question: 'What is your experience with microservices architecture?' }
          ]
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 3,
      jobId: 5, // Product Manager
      title: 'Product Manager Assessment',
      description: 'Assessment for product management candidates',
      sections: [
        {
          id: 1,
          title: 'Product Strategy',
          questions: [
            { ...sampleQuestions[2], question: 'How many years of product management experience do you have?' },
            { ...sampleQuestions[3], question: 'Describe a product you launched from conception to market.' },
            { ...sampleQuestions[8], question: 'What motivates you about product management?' }
          ]
        },
        {
          id: 2,
          title: 'Analytics & Tools',
          questions: [
            { ...sampleQuestions[1], question: 'Which analytics tools have you used?', options: ['Google Analytics', 'Mixpanel', 'Amplitude', 'Hotjar', 'Tableau'] },
            { ...sampleQuestions[9], question: 'Rate your data analysis skills (1-10)' }
          ]
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
};

// Initialize database with seed data
export const initializeDatabase = async () => {
  try {
    // Check if data already exists
    const existingJobs = await db.jobs.count();
    
    if (existingJobs === 0) {
      console.log('Seeding database...');
      
      // Seed jobs
      const jobs = generateJobs();
      await db.jobs.bulkAdd(jobs);
      
      // Seed candidates
      const candidates = generateCandidates();
      await db.candidates.bulkAdd(candidates);
      
      // Seed assessments
      const assessments = generateAssessments();
      await db.assessments.bulkAdd(assessments);
      
      // Generate some candidate timeline entries
      const timelineEntries = [];
      const stages = ['applied', 'screen', 'tech', 'offer', 'hired', 'rejected'];
      
      for (let i = 1; i <= 100; i++) {
        const numEntries = Math.floor(Math.random() * 3) + 1;
        let currentStage = 'applied';
        
        for (let j = 0; j < numEntries; j++) {
          const nextStageIndex = Math.min(stages.indexOf(currentStage) + 1, stages.length - 1);
          const toStage = stages[nextStageIndex];
          
          timelineEntries.push({
            candidateId: i,
            fromStage: currentStage,
            toStage: toStage,
            timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
            notes: `Moved from ${currentStage} to ${toStage}`
          });
          
          currentStage = toStage;
        }
      }
      
      await db.candidateTimeline.bulkAdd(timelineEntries);
      
      console.log('Database seeded successfully');
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// Helper functions for database operations
export const dbOperations = {
  // Jobs
  async getJobs(filters = {}) {
    let query = db.jobs.orderBy('order');
    
    if (filters.status) {
      query = query.filter(job => job.status === filters.status);
    }
    
    if (filters.search) {
      query = query.filter(job => 
        job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        job.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
      );
    }
    
    return await query.toArray();
  },

  async getJob(id) {
    return await db.jobs.get(parseInt(id));
  },

  async createJob(jobData) {
    const maxOrder = await db.jobs.orderBy('order').last();
    const newJob = {
      ...jobData,
      order: (maxOrder?.order || 0) + 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const id = await db.jobs.add(newJob);
    return { ...newJob, id };
  },

  async updateJob(id, updates) {
    await db.jobs.update(parseInt(id), {
      ...updates,
      updatedAt: new Date()
    });
    return await db.jobs.get(parseInt(id));
  },

  async reorderJobs(fromOrder, toOrder) {
    const jobs = await db.jobs.orderBy('order').toArray();
    
    // Simulate occasional failure for testing rollback
    if (Math.random() < 0.1) {
      throw new Error('Reorder failed');
    }
    
    // Update order values
    const updates = jobs.map(job => {
      let newOrder = job.order;
      
      if (fromOrder < toOrder) {
        if (job.order === fromOrder) {
          newOrder = toOrder;
        } else if (job.order > fromOrder && job.order <= toOrder) {
          newOrder = job.order - 1;
        }
      } else {
        if (job.order === fromOrder) {
          newOrder = toOrder;
        } else if (job.order >= toOrder && job.order < fromOrder) {
          newOrder = job.order + 1;
        }
      }
      
      return { id: job.id, order: newOrder };
    });
    
    await db.transaction('rw', db.jobs, async () => {
      for (const update of updates) {
        await db.jobs.update(update.id, { order: update.order });
      }
    });
  },

  // Candidates
  async getCandidates(filters = {}) {
    let query = db.candidates.orderBy('createdAt').reverse();
    
    if (filters.stage) {
      query = query.filter(candidate => candidate.stage === filters.stage);
    }
    
    if (filters.search) {
      query = query.filter(candidate =>
        candidate.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        candidate.email.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    
    return await query.toArray();
  },

  async getCandidate(id) {
    return await db.candidates.get(parseInt(id));
  },

  async updateCandidateStage(id, newStage, notes = '') {
    const candidate = await db.candidates.get(parseInt(id));
    if (!candidate) return null;
    
    // Add timeline entry
    await db.candidateTimeline.add({
      candidateId: parseInt(id),
      fromStage: candidate.stage,
      toStage: newStage,
      timestamp: new Date(),
      notes
    });
    
    // Update candidate
    await db.candidates.update(parseInt(id), {
      stage: newStage,
      updatedAt: new Date()
    });
    
    return await db.candidates.get(parseInt(id));
  },

  async getCandidateTimeline(candidateId) {
    return await db.candidateTimeline
      .where('candidateId')
      .equals(parseInt(candidateId))
      .orderBy('timestamp')
      .toArray();
  },

  // Assessments
  async getAssessment(jobId) {
    return await db.assessments.where('jobId').equals(parseInt(jobId)).first();
  },

  async saveAssessment(jobId, assessmentData) {
    const existing = await db.assessments.where('jobId').equals(parseInt(jobId)).first();
    
    if (existing) {
      await db.assessments.update(existing.id, {
        ...assessmentData,
        updatedAt: new Date()
      });
      return await db.assessments.get(existing.id);
    } else {
      const id = await db.assessments.add({
        ...assessmentData,
        jobId: parseInt(jobId),
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return await db.assessments.get(id);
    }
  },

  async submitAssessmentResponse(assessmentId, candidateId, responses) {
    return await db.assessmentResponses.add({
      assessmentId: parseInt(assessmentId),
      candidateId: parseInt(candidateId),
      responses,
      submittedAt: new Date()
    });
  },

  async getAssessmentResponse(assessmentId, candidateId) {
    return await db.assessmentResponses
      .where(['assessmentId', 'candidateId'])
      .equals([parseInt(assessmentId), parseInt(candidateId)])
      .first();
  }
};