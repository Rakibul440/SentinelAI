export function HeroNetworkGraphic() {
  return (
    <div
      className="hero-visual-wrap"
      aria-label="Illustration of SentinelAI detecting and containing a live network threat"
    >
      <div className="hero-visual-glow" />
      <svg
        className="hero-visual"
        viewBox="0 0 900 660"
        role="img"
        aria-labelledby="heroSvgTitle heroSvgDesc"
      >
        <title id="heroSvgTitle">SentinelAI live threat detection system</title>
        <desc id="heroSvgDesc">
          A dark silver network map connects protected Linux devices to a live monitoring console.
          An amber alert identifies suspicious SSH traffic and a response action.
        </desc>
        <defs>
          <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f0f2f3" />
            <stop offset=".45" stopColor="#aab2b8" />
            <stop offset="1" stopColor="#68727a" />
          </linearGradient>
          <linearGradient id="darkPanel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#171b1e" />
            <stop offset="1" stopColor="#0b0e10" />
          </linearGradient>
          <linearGradient id="amber" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd37b" />
            <stop offset="1" stopColor="#d99026" />
          </linearGradient>
          <radialGradient id="coreGlow">
            <stop offset="0" stopColor="#d7dfe4" stopOpacity=".19" />
            <stop offset="1" stopColor="#d7dfe4" stopOpacity="0" />
          </radialGradient>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="#b9c3ca" strokeOpacity=".07" strokeWidth="1" />
          </pattern>
          <filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="amberGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse cx="458" cy="321" rx="415" ry="290" fill="url(#coreGlow)" />
        <path d="M30 76H870V584H30Z" fill="url(#grid)" opacity=".6" />
        <g
          className="network-lines"
          fill="none"
          stroke="#98a4ac"
          strokeOpacity=".38"
          strokeWidth="1.6"
        >
          <path d="M141 175 285 230 424 154 571 226 742 143" />
          <path d="M112 447 270 387 424 474 612 393 790 462" />
          <path d="M285 230 270 387M424 154 424 474M571 226 612 393M742 143 790 462" />
          <path d="M141 175 112 447M742 143 790 462" strokeDasharray="4 8" />
        </g>
        <g
          className="network-dashes"
          fill="none"
          stroke="#d2d9de"
          strokeWidth="2"
          strokeDasharray="3 12"
          strokeLinecap="round"
        >
          <path d="M141 175 285 230 424 154 571 226 742 143" />
          <path d="M112 447 270 387 424 474 612 393 790 462" />
        </g>
        <g transform="translate(70 122)">
          <rect
            width="144"
            height="105"
            rx="3"
            fill="url(#darkPanel)"
            stroke="#6e7880"
            strokeOpacity=".65"
          />
          <rect x="12" y="12" width="120" height="7" rx="1" fill="#d0d7dc" fillOpacity=".17" />
          <g fill="none" stroke="#9ca7ae" strokeWidth="1.6">
            <rect x="14" y="31" width="116" height="20" rx="2" />
            <rect x="14" y="60" width="116" height="20" rx="2" />
          </g>
          <g fill="#bac3c9">
            <circle cx="23" cy="41" r="2.5" />
            <circle cx="23" cy="70" r="2.5" />
          </g>
          <path d="M34 41H92M34 70H110" stroke="#aeb9c0" strokeOpacity=".48" strokeWidth="2" />
          <text x="13" y="96" fill="#89949b" fontSize="8" letterSpacing="1.4">
            HOST / LINUX NODE
          </text>
        </g>
        <g transform="translate(672 92)">
          <rect
            width="150"
            height="110"
            rx="3"
            fill="url(#darkPanel)"
            stroke="#6e7880"
            strokeOpacity=".65"
          />
          <path d="M13 17H137" stroke="#8d989f" strokeOpacity=".5" />
          <path
            d="M20 82 43 67 61 73 82 43 102 53 128 29"
            fill="none"
            stroke="#bdc6cc"
            strokeWidth="2"
          />
          <path
            d="M20 82 43 67 61 73 82 43 102 53 128 29V90H20Z"
            fill="#aab4bb"
            fillOpacity=".08"
          />
          <circle cx="128" cy="29" r="3" fill="#f3bd58" filter="url(#amberGlow)" />
          <text x="13" y="101" fill="#89949b" fontSize="8" letterSpacing="1.3">
            GATEWAY / FLOW DATA
          </text>
        </g>
        <g transform="translate(42 408)">
          <rect
            width="142"
            height="88"
            rx="3"
            fill="url(#darkPanel)"
            stroke="#6e7880"
            strokeOpacity=".65"
          />
          <circle cx="26" cy="25" r="7" fill="#aeb8be" fillOpacity=".16" stroke="#b7c0c6" />
          <path d="M26 20V30M21 25H31" stroke="#dbe0e3" strokeWidth="1.3" />
          <text x="44" y="28" fill="#d9dfe3" fontSize="10" fontWeight="600">
            Agent online
          </text>
          <text x="14" y="53" fill="#89949b" fontSize="8" letterSpacing="1.2">
            BUFFER HEALTH
          </text>
          <rect x="14" y="64" width="112" height="5" rx="1" fill="#343b40" />
          <rect x="14" y="64" width="82" height="5" rx="1" fill="#c0c8cd" />
        </g>
        <g transform="translate(725 423)">
          <rect
            width="135"
            height="88"
            rx="3"
            fill="url(#darkPanel)"
            stroke="#6e7880"
            strokeOpacity=".65"
          />
          <text x="14" y="21" fill="#89949b" fontSize="8" letterSpacing="1.2">
            INGESTION RATE
          </text>
          <text x="14" y="48" fill="#e3e7ea" fontSize="23" fontWeight="700">
            2.8k
          </text>
          <text x="69" y="47" fill="#93a0a8" fontSize="8">
            events/min
          </text>
          <path
            d="M14 69 28 60 40 64 54 50 68 55 82 43 98 48 119 33"
            stroke="#bec7cd"
            strokeWidth="1.6"
            fill="none"
          />
        </g>
        <g className="radar-core">
          <circle cx="424" cy="315" r="132" fill="none" stroke="#b7c1c8" strokeOpacity=".1" />
          <circle
            cx="424"
            cy="315"
            r="107"
            fill="none"
            stroke="#c4cdd2"
            strokeOpacity=".25"
            strokeDasharray="2 9"
          />
          <circle
            cx="424"
            cy="315"
            r="78"
            fill="#171c20"
            stroke="#aeb8be"
            strokeOpacity=".65"
            strokeWidth="1.4"
          />
          <circle cx="424" cy="315" r="64" fill="none" stroke="#c7d0d5" strokeOpacity=".16" />
          <path
            d="M424 237V393M346 315H502M369 260 479 370M479 260 369 370"
            stroke="#c6cfd4"
            strokeOpacity=".13"
          />
          <circle cx="424" cy="315" r="52" fill="url(#coreGlow)" />
          <path
            d="M424 271 461 285V312C461 339 445 357 424 369 403 357 387 339 387 312V285L424 271Z"
            fill="#1a2024"
            stroke="url(#metal)"
            strokeWidth="2.5"
          />
          <path
            d="m408 316 11 11 23-26"
            fill="none"
            stroke="#e1e6e9"
            strokeWidth="4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <circle cx="424" cy="315" r="4" fill="#f2b84b" filter="url(#amberGlow)" />
        </g>
        <g className="sweep">
          <path d="M424 315 424 181A134 134 0 0 1 536 242Z" fill="#b9c4ca" fillOpacity=".07" />
          <path d="M424 315V181" stroke="#dae0e4" strokeOpacity=".32" strokeWidth="1.5" />
        </g>
        <g className="orbit-dot">
          <circle cx="424" cy="181" r="4" fill="#e4e9ec" filter="url(#softGlow)" />
        </g>
        <g className="signal signal-a">
          <circle cx="285" cy="230" r="5" fill="#f0b650" filter="url(#amberGlow)" />
          <circle cx="285" cy="230" r="12" fill="none" stroke="#f0b650" strokeOpacity=".5" />
        </g>
        <g className="signal signal-b">
          <circle cx="571" cy="226" r="4" fill="#dce2e6" />
          <circle cx="571" cy="226" r="11" fill="none" stroke="#cdd5da" strokeOpacity=".45" />
        </g>
        <g className="signal signal-c">
          <circle cx="612" cy="393" r="4" fill="#dce2e6" />
          <circle cx="612" cy="393" r="11" fill="none" stroke="#cdd5da" strokeOpacity=".4" />
        </g>
        <g transform="translate(515 342)" className="threat-toast">
          <rect width="236" height="91" rx="3" fill="#171719" stroke="#a9792e" strokeWidth="1.2" />
          <rect x="0" y="0" width="3" height="91" fill="url(#amber)" />
          <circle cx="25" cy="25" r="10" fill="#e5a83e" fillOpacity=".15" stroke="#eab04a" />
          <path d="M25 19V27M25 31V32" stroke="#f1c16c" strokeWidth="1.7" strokeLinecap="round" />
          <text x="44" y="21" fill="#f0bd60" fontSize="8" fontWeight="700" letterSpacing="1.5">
            THREAT DETECTED
          </text>
          <text x="17" y="49" fill="#e9edf0" fontSize="11" fontWeight="600">
            SSH brute-force pattern
          </text>
          <text x="17" y="66" fill="#9da8af" fontSize="8.5">
            185.220.101.42 · Confidence 98%
          </text>
          <rect x="166" y="74" width="55" height="12" rx="1" fill="#49391f" />
          <text x="193.5" y="82.5" fill="#f2c16d" fontSize="7" textAnchor="middle" fontWeight="700">
            INVESTIGATE
          </text>
        </g>
        <g transform="translate(211 529)">
          <rect width="474" height="82" rx="3" fill="#111518" stroke="#515b62" strokeOpacity=".7" />
          <path d="M0 25H474" stroke="#606b73" strokeOpacity=".35" />
          <circle cx="17" cy="13" r="3" fill="#83b79c" />
          <text x="28" y="16" fill="#a8b2b9" fontSize="8" letterSpacing="1.4">
            LIVE EVENT STREAM
          </text>
          <text x="17" y="44" fill="#d9dfe3" fontSize="9" fontFamily="monospace">
            14:32:08 AUTH failed_password host=ubuntu-prod-01
          </text>
          <text x="17" y="61" fill="#d7a84f" fontSize="9" fontFamily="monospace">
            14:32:09 RULE AUTH-SSH-004 severity=critical
          </text>
          <text x="17" y="75" fill="#89959d" fontSize="8" fontFamily="monospace">
            14:32:10 ENGINE correlation_id=INC-0084 status=active
          </text>
          <rect x="434" y="36" width="24" height="28" rx="1" fill="#222a2f" />
          <path d="M440 44H452M440 50H452M440 56H449" stroke="#c4ccd1" strokeWidth="1.2" />
        </g>
        <g className="floating-label" transform="translate(342 91)">
          <rect width="164" height="24" rx="2" fill="#161b1f" stroke="#65717a" strokeOpacity=".6" />
          <circle cx="12" cy="12" r="3" fill="#83b79c" />
          <text x="23" y="15.5" fill="#bdc6cc" fontSize="8" letterSpacing="1.2">
            INTELLIGENCE ENGINE ACTIVE
          </text>
        </g>
        <g fill="#b5bfc6" opacity=".55">
          <circle cx="54" cy="285" r="1.3" />
          <circle cx="819" cy="278" r="1.3" />
          <circle cx="304" cy="74" r="1.3" />
          <circle cx="623" cy="570" r="1.3" />
          <circle cx="874" cy="355" r="1.3" />
          <circle cx="95" cy="558" r="1.3" />
        </g>
      </svg>
      <div className="visual-caption">
        <span className="pulse-dot" /> LIVE TELEMETRY <span className="caption-divider" /> HOST +
        GATEWAY INTELLIGENCE
      </div>
    </div>
  );
}
