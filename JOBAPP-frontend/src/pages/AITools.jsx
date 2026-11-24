import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Wand2,
  Brain,
  Target,
  Loader2,
  FileUp,
  Copy,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import Button from '../components/Button';
import Input, { Textarea, Select } from '../components/Input';
import { analyzeResume, generateInterviewQuestions } from '../api/ai';

const sampleJobDesc = `Senior Product Engineer at Stripe
Location: Remote (US)
Salary: $140k - $170k

We're building the future of payments infrastructure. Join our Stripe Connect team to design and develop APIs that power millions of businesses worldwide.

Requirements:
- 5+ years of production experience with React, TypeScript, Node.js
- Deep experience building and scaling REST/GraphQL APIs
- Strong system design skills - distributed systems, caching, data modeling
- Experience with AWS or similar cloud platforms
- Familiarity with Kubernetes, Docker, CI/CD
- Knowledge of payment systems or fintech is a big plus

Bonus:
- Experience with Go or Rust
- Open source contributions
- Domain knowledge in payments / compliance (PCI-DSS)

What you'll do:
- Design and build core payment processing services
- Lead cross-team initiatives with product and design
- Mentor engineers and drive technical decisions
- Own services end-to-end from design to on-call`;

function fileToPayload(file) {
  return new Promise((resolve, reject) => {
    const isText = file.type === 'text/plain' || /\.txt$/i.test(file.name);
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (isText) {
        resolve({ resumeText: result });
      } else {
        resolve({ file: { mimeType: 'application/pdf', data: result.split(',')[1] || '' } });
      }
    };
    if (isText) reader.readAsText(file);
    else reader.readAsDataURL(file);
  });
}

export default function AITools() {
  const [searchParams] = useSearchParams();
  const [jobDescription, setJobDescription] = useState(sampleJobDesc);
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeDrag, setResumeDrag] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analysisError, setAnalysisError] = useState('');

  const [interviewRole, setInterviewRole] = useState(searchParams.get('role') || 'Senior Frontend Engineer');
  const [interviewCompany, setInterviewCompany] = useState(searchParams.get('company') || 'Stripe');
  const [interviewLevel, setInterviewLevel] = useState('Senior');
  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [questionsError, setQuestionsError] = useState('');
  const [openCategory, setOpenCategory] = useState('Technical');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setAnalysisError('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setResumeDrag(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type === 'application/pdf' || file.name.match(/\.(pdf|txt)$/i))) {
      setResumeFile(file);
      setAnalysisError('');
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim() || !resumeFile) return;
    setAnalyzing(true);
    setAnalysisError('');
    setAnalysis(null);
    try {
      const resume = await fileToPayload(resumeFile);
      const result = await analyzeResume({ jobDescription, ...resume });
      setAnalysis(result);
    } catch (err) {
      setAnalysisError(err.message || 'Something went wrong while analyzing your resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerate = async () => {
    if (!interviewRole.trim() || !interviewCompany.trim()) return;
    setGenerating(true);
    setQuestionsError('');
    try {
      const result = await generateInterviewQuestions({
        role: interviewRole,
        company: interviewCompany,
        level: interviewLevel,
      });
      setQuestions(result);
      setOpenCategory(result[0]?.category ?? null);
    } catch (err) {
      setQuestionsError(err.message);
      setQuestions(null);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-navy-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              AI Tools
            </h1>
            <p className="text-sm text-gray-500">
              Powered by CareerTrack AI to accelerate your job search
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <section className="card xl:col-span-3 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-5 h-5 text-navy-700" />
                <h2 className="text-lg font-bold text-gray-900">Resume–Job Match</h2>
              </div>
              <p className="text-sm text-gray-500">
                Compare your resume against a job description to identify gaps.
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
              <div className="md:col-span-3">
                <Textarea
                  id="jobdesc"
                  label="Job Description"
                  rows={10}
                  placeholder="Paste the full job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="font-mono text-xs leading-relaxed"
                />
              </div>

              <div className="md:col-span-2">
                <label className="input-label">Resume Upload</label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setResumeDrag(true);
                  }}
                  onDragLeave={() => setResumeDrag(false)}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    resumeDrag
                      ? 'border-purple-400 bg-purple-50'
                      : resumeFile
                      ? 'border-green-300 bg-green-50'
                      : 'border-gray-300 bg-gray-50 hover:border-navy-300 hover:bg-navy-50/30'
                  }`}
                  onClick={() => document.getElementById('resume-input')?.click()}
                >
                  <input
                    id="resume-input"
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    className="sr-only"
                    onChange={handleFileChange}
                  />
                  {resumeFile ? (
                    <div className="flex flex-col items-center gap-2 py-2">
                      <div className="w-11 h-11 rounded-xl bg-white border border-green-200 flex items-center justify-center">
                        <FileUp className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
                          {resumeFile.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(resumeFile.size / 1024).toFixed(1)} KB · uploaded
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setResumeFile(null);
                        }}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 mt-1"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-4">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 flex items-center justify-center">
                        <Upload className="w-6 h-6 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-700">
                          Click or drag file
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          PDF, DOCX, or TXT · Max 10MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-xs text-gray-400">
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  Powered by Gemini · Results are generated by live AI
                </span>
              </p>
              <Button
                variant="purple"
                onClick={handleAnalyze}
                disabled={analyzing || !jobDescription.trim() || !resumeFile}
                icon={
                  analyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )
                }
              >
                {analyzing ? 'Analyzing...' : 'Analyze Match'}
              </Button>
            </div>
          </div>

          {analyzing && !analysis && (
            <div className="px-6 pb-6">
              <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-5">
                <div className="flex items-center gap-3">
                  <div className="relative w-8 h-8">
                    <div className="absolute inset-0 rounded-full border-2 border-purple-200"></div>
                    <div className="absolute inset-0 rounded-full border-2 border-purple-600 border-t-transparent animate-spin"></div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-purple-900">AI is analyzing your fit...</p>
                    <p className="text-xs text-purple-700">Extracting keywords, skills, and requirements</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-2 bg-white rounded-full overflow-hidden">
                    <div className="h-full w-1/3 bg-purple-500 rounded-full animate-pulse" />
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-navy-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {analysisError && (
            <div className="px-6 pb-6">
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{analysisError}</p>
              </div>
            </div>
          )}

          {analysis && (
            <div className="border-t border-gray-100 px-6 py-6 space-y-6 bg-gradient-to-b from-gray-50/50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Brain className="w-4 h-4 text-purple-600" />
                    AI Analysis Results
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Based on resume vs. job description comparison
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                      Match Score
                    </div>
                    <div className="flex items-baseline gap-1 justify-end">
                      <span className="text-3xl font-bold text-navy-700">{analysis.matchScore}</span>
                      <span className="text-sm font-semibold text-gray-400">/100</span>
                    </div>
                  </div>
                  <div className="relative w-16 h-16">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                      <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="url(#grad)"
                        strokeWidth="3"
                        strokeDasharray={`${analysis.matchScore}, 100`}
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#4f46e5" />
                          <stop offset="100%" stopColor="#7c3aed" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-xl border border-green-100 bg-white overflow-hidden">
                  <div className="px-4 py-3 bg-green-50/60 border-b border-green-100 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <h4 className="text-sm font-bold text-green-900">Matching Skills</h4>
                    <span className="ml-auto text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                      {analysis.matchingSkills.length}
                    </span>
                  </div>
                  <ul className="p-4 space-y-2">
                    {analysis.matchingSkills.map((skill, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-red-100 bg-white overflow-hidden">
                  <div className="px-4 py-3 bg-red-50/60 border-b border-red-100 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <h4 className="text-sm font-bold text-red-900">Missing Skills</h4>
                    <span className="ml-auto text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                      {analysis.missingSkills.length}
                    </span>
                  </div>
                  <ul className="p-4 space-y-2">
                    {analysis.missingSkills.map((skill, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-navy-100 bg-white overflow-hidden">
                <div className="px-4 py-3 bg-navy-50/60 border-b border-navy-100 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-navy-600" />
                  <h4 className="text-sm font-bold text-navy-900">AI Suggestions</h4>
                </div>
                <ul className="p-4 space-y-3">
                  {analysis.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50/70 border border-gray-100">
                      <span className="w-6 h-6 rounded-lg bg-white border border-navy-200 text-navy-700 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        {i + 1}
                      </span>
                      <span className="text-sm text-gray-700 leading-relaxed pt-0.5">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>

        <section className="card xl:col-span-2 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              <Wand2 className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-bold text-gray-900">Interview Question Generator</h2>
            </div>
            <p className="text-sm text-gray-500">
              Generate tailored interview questions for your upcoming round.
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="company-name"
                label="Company"
                placeholder="Stripe"
                value={interviewCompany}
                onChange={(e) => setInterviewCompany(e.target.value)}
              />
              <Select
                id="level"
                label="Level"
                value={interviewLevel}
                onChange={(e) => setInterviewLevel(e.target.value)}
              >
                <option>Intern</option>
                <option>Junior</option>
                <option>Mid</option>
                <option>Senior</option>
                <option>Staff</option>
                <option>Principal</option>
              </Select>
            </div>
            <Input
              id="role-name"
              label="Role"
              placeholder="Senior Frontend Engineer"
              value={interviewRole}
              onChange={(e) => setInterviewRole(e.target.value)}
            />

            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-gray-400">
                {questions && `${questions.reduce((s, c) => s + c.questions.length, 0)} questions generated`}
              </p>
              <Button
                variant="primary"
                onClick={handleGenerate}
                disabled={generating || !interviewRole.trim() || !interviewCompany.trim()}
                icon={
                  generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )
                }
              >
                {generating ? 'Generating...' : 'Generate Questions'}
              </Button>
            </div>

            {questionsError && (
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{questionsError}</p>
              </div>
            )}

            {generating && !questions && (
              <div className="rounded-xl border border-navy-100 bg-navy-50/40 p-5">
                <div className="flex items-center gap-3">
                  <Brain className="w-5 h-5 text-navy-600 animate-pulse" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Crafting questions...</p>
                    <p className="text-xs text-navy-700">Analyzing role requirements at {interviewCompany}</p>
                  </div>
                </div>
              </div>
            )}

            {questions && (
              <div className="space-y-3 pt-2 border-t border-gray-100 mt-2">
                {questions.map((cat) => {
                  const isOpen = openCategory === cat.category;
                  return (
                    <div
                      key={cat.category}
                      className={`rounded-xl border overflow-hidden transition-all ${
                        isOpen ? 'border-navy-200' : 'border-gray-200'
                      }`}
                    >
                      <button
                        onClick={() => setOpenCategory(isOpen ? null : cat.category)}
                        className="w-full flex items-center justify-between p-3.5 bg-gray-50/60 hover:bg-gray-100/60 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                            cat.category === 'Technical' ? 'bg-navy-100 text-navy-700' :
                            cat.category === 'Behavioral' ? 'bg-purple-100 text-purple-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {cat.questions.length}
                          </span>
                          <span className="text-sm font-bold text-gray-900">{cat.category}</span>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-500" />
                        )}
                      </button>
                      {isOpen && (
                        <ol className="p-4 pt-0 space-y-3">
                          {cat.questions.map((q, i) => (
                            <li key={i} className="flex items-start gap-3 pt-3 border-t border-gray-100 first:pt-3 first:border-t-0">
                              <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center flex-shrink-0 text-[11px] font-bold mt-0.5">
                                {i + 1}
                              </span>
                              <p className="text-sm text-gray-700 leading-relaxed flex-1">{q}</p>
                              <button
                                className="p-1.5 rounded-md text-gray-300 hover:text-navy-700 hover:bg-navy-50 flex-shrink-0"
                                aria-label="Copy question"
                                onClick={() => navigator.clipboard?.writeText(q)}
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
