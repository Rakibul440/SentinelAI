import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Cpu,
  Download,
  LockKeyhole,
  Network,
  Radar,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Logo } from '../components/common/Logo';
import { Seo } from '../components/common/Seo';
import { HeroNetworkGraphic } from '../components/visual/HeroNetworkGraphic';

const capabilities = [
  {
    icon: Radar,
    title: 'See the signal',
    text: 'Collect and normalize Linux host logs and gateway telemetry into one consistent security event stream.',
  },
  {
    icon: Cpu,
    title: 'Understand the threat',
    text: 'Correlate rule matches and anomaly signals into explainable alerts, timelines and incident context.',
  },
  {
    icon: LockKeyhole,
    title: 'Respond with control',
    text: 'Move from detection to governed response with policy-led actions and explicit approval boundaries.',
  },
];
const steps = [
  {
    n: '01',
    name: 'Deploy an agent',
    text: 'Install one SentinelAI agent package on each Linux system. Choose Host or Gateway mode.',
  },
  {
    n: '02',
    name: 'Connect telemetry',
    text: 'The agent validates, enriches and durably buffers events before secure delivery.',
  },
  {
    n: '03',
    name: 'Investigate clearly',
    text: 'The intelligence server correlates activity and gives analysts a traceable incident story.',
  },
];

export function LandingPage() {
  return (
    <div className="landing-page">
      <Seo
        title="Intelligent Cyber Defense"
        description="SentinelAI correlates Linux host and gateway telemetry into explainable security detections and controlled response."
        path="/"
        indexable
      />
      <header className="landing-nav">
        <Link to="/" aria-label="SentinelAI home">
          <Logo />
        </Link>
        <nav>
          <a href="#platform">Platform</a>
          <a href="#workflow">How it works</a>
          <a href="#capabilities">Capabilities</a>
        </nav>
        <div className="landing-nav-actions">
          <Link to="/agents/deploy" className="nav-login">
            <span className="hidden md:inline-block">
              Download 
            </span>
            {" "}
             Agent 
          </Link>
          <Link to="/login" className="nav-login hidden md:inline-block">
            Sign in
          </Link>
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            <span className="hidden md:inline-block">
            Open 
            </span>
            console <ArrowUpRight size={14} />
          </Link>
        </div>
      </header>
      <main>
        <section className="landing-hero">
          <div className="hero-copy">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="hero-kicker"
            >
              <span className="pulse-dot" /> LINUX-NATIVE DEFENSE / INTELLIGENCE-LED
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
            >
              SEE THE THREAT.
              <br />
              <span>OWN THE RESPONSE.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
            >
              One clear view of your Linux infrastructure. SentinelAI turns raw host and gateway
              telemetry into explainable detections, connected incidents and controlled action.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
            >
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Explore the console <ArrowRight size={16} />
              </Link>
              <a href="#platform" className="btn btn-secondary btn-lg">
                Explore platform <ArrowDown size={15} />
              </a>
            </motion.div>
            <div className="hero-proof">
              <div className="proof-icons">
                <span>
                  <ShieldCheck size={14} />
                </span>
                <span>
                  <Terminal size={14} />
                </span>
                <span>
                  <Network size={14} />
                </span>
              </div>
              <span>HOST + GATEWAY TELEMETRY</span>
              <i /> <span>EXPLAINABLE DETECTION</span>
            </div>
          </div>
          <HeroNetworkGraphic />
        </section>
        <section className="hero-bottomline">
          <span>DESIGNED FOR LINUX INFRASTRUCTURE</span>
          <div>
            <span>01 / COLLECT</span>
            <span>02 / DETECT</span>
            <span>03 / CORRELATE</span>
            <span>04 / RESPOND</span>
          </div>
        </section>
        <section className="landing-section platform-section" id="platform">
          <div className="section-intro">
            <div className="eyebrow">THE SENTINELAI PLATFORM</div>
            <h2>
              DEFENSE THAT
              <br />
              <span>CONNECTS THE DOTS.</span>
            </h2>
            <p>
              Security signals are only useful when they tell a coherent story. SentinelAI connects
              activity across protected hosts and gateways, then gives your team the context to act.
            </p>
          </div>
          <div className="capability-grid" id="capabilities">
            {capabilities.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.article
                  className="capability-card"
                  key={item.title}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="capability-top">
                    <span>0{index + 1}</span>
                    <Icon size={19} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <div className="capability-line" />
                </motion.article>
              );
            })}
          </div>
        </section>
        <section className="landing-section workflow-section" id="workflow">
          <div className="workflow-heading">
            <div>
              <div className="eyebrow">FROM SIGNAL TO ACTION</div>
              <h2>
                BUILT FOR THE
                <br />
                <span>FULL RESPONSE LOOP.</span>
              </h2>
            </div>
            <p>
              Designed as a distributed system: lightweight collection at the edge, centralized
              intelligence, and analyst-controlled response.
            </p>
          </div>
          <div className="workflow-steps">
            {steps.map((step, index) => (
              <article className="workflow-step" key={step.n}>
                <div className="step-index">
                  {step.n}
                  <span />
                </div>
                <div>
                  <h3>{step.name}</h3>
                  <p>{step.text}</p>
                </div>
                {index !== steps.length - 1 && <ChevronRight className="step-arrow" size={18} />}
              </article>
            ))}
          </div>
        </section>
        <section className="landing-cta">
          <div className="cta-noise" />
          <div>
            <div className="eyebrow amber-eyebrow">
              <Zap size={12} /> START WITH VISIBILITY
            </div>
            <h2>
              YOUR INFRASTRUCTURE.
              <br />
              <span>IN CLEAR FOCUS.</span>
            </h2>
            <p>
              Explore the SentinelAI console with a live-feeling demo workspace and realistic sample
              telemetry.
            </p>
          </div>
          <div className="landing-cta-actions">
            <Link to="/agents/deploy" className="btn btn-secondary btn-lg">
              <Download size={15} /> Download Linux agent
            </Link>
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              Enter demo console <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <Logo />
        <span>© 2026 SentinelAI. Intelligent cyber defense.</span>
        <div>
          <a href="#platform">Platform</a>
          <Link to="/login">Sign in</Link>
          <Link to="/dashboard">Demo console</Link>
        </div>
      </footer>
    </div>
  );
}
