// Dedicated, distinct SVG Flyer Template Renderers for Canva Studio.
// Each template features unique layout patterns, authentic domain imagery, and visual assets.

export function renderEnginePosterSvg(template, primary, secondary, displayHeadline, options = {}) {
  const { hideText = false } = options;
  const layout = template?.layoutStyle || "asymmetric-card-grid";
  const bg = template?.colorScheme?.bg || "#ffffff";
  const headline = displayHeadline || template?.headline || "PREMIER SERVICES";
  const subhead = options?.subheadline || template?.subheadline || "";
  const brand = template?.shortTitle || "BRAND";
  const offer = options?.quote || template?.quote || "SPECIAL OFFER";
  const contact = template?.contact || "WWW.YOURBRAND.COM";
  const heroImg = template?.heroImage || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80";
  const steps = (options?.steps && options.steps.length > 0) ? options.steps : (template?.steps || [
    { step: "01", title: "Premium Quality", desc: "Top tier standard" },
    { step: "02", title: "Expert Care", desc: "Dedicated professionals" },
    { step: "03", title: "Guaranteed Satisfaction", desc: "Best experience" }
  ]);
  const isDarkBg = bg === "#000000" || bg.startsWith("#0") || bg.startsWith("#1") || bg.startsWith("#2");
  const textCol = isDarkBg ? "#f8fafc" : "#0f172a";

  // 1. SPLIT DIAGONAL HERO
  if (layout === "split-diagonal-hero") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill={bg} />
        {/* Slanted Top Backdrop */}
        <polygon points="0,0 400,0 400,240 0,180" fill={primary} />
        {/* Diagonal Accent Stripe */}
        <polygon points="0,180 400,240 400,250 0,190" fill={secondary} opacity="0.8" />
        {/* Cutout Photo */}
        <image href={heroImg} x="195" y="30" width="185" height="180" preserveAspectRatio="xMidYMid slice" clipPath="url(#split-clip)" />
        <clipPath id="split-clip">
          <rect x="195" y="30" width="185" height="180" rx="14" />
        </clipPath>
        <rect x="195" y="30" width="185" height="180" rx="14" fill="none" stroke="#ffffff" strokeWidth="2.5" />

        {!hideText && (
          <>
            <text x="24" y="35" fontFamily="'Inter', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
              ✦ {brand.toUpperCase()}
            </text>
            <text x="24" y="65" fontFamily="'Impact', 'Bebas Neue', sans-serif" fontSize="24" fontWeight="900" fill="#ffffff" letterSpacing="0.5">
              {headline.slice(0, 16)}
            </text>
            {headline.length > 16 && (
              <text x="24" y="90" fontFamily="'Impact', 'Bebas Neue', sans-serif" fontSize="24" fontWeight="900" fill="#ffffff" letterSpacing="0.5">
                {headline.slice(16, 32)}
              </text>
            )}

            {/* Offer Ribbon */}
            <rect x="24" y="125" width="155" height="28" rx="6" fill={secondary} />
            <text x="32" y="143" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="800" fill="#ffffff">
              ★ {offer.slice(0, 22)}
            </text>

            {/* Subhead Description */}
            <text x="24" y="275" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="600" fill={textCol}>
              {subhead.slice(0, 58)}
            </text>
            {subhead.length > 58 && (
              <text x="24" y="290" fontFamily="'Inter', sans-serif" fontSize="9" fill={isDarkBg ? "#94a3b8" : "#64748b"}>
                {subhead.slice(58, 120)}
              </text>
            )}

            {/* 3 Step Cards */}
            {steps.slice(0, 3).map((s, idx) => (
              <g key={idx} transform={`translate(${24 + idx * 122}, 310)`}>
                <rect width="112" height="96" rx="8" fill={isDarkBg ? "#18181b" : "#f8fafc"} stroke={isDarkBg ? "#27272a" : "#e2e8f0"} strokeWidth="1" />
                <rect x="8" y="10" width="22" height="18" rx="4" fill={primary} />
                <text x="19" y="23" fontFamily="'Inter', sans-serif" fontSize="8.5" fontWeight="900" fill="#ffffff" textAnchor="middle">
                  {s.step || `0${idx + 1}`}
                </text>
                <text x="8" y="44" fontFamily="'Inter', sans-serif" fontSize="9" fontWeight="800" fill={textCol}>
                  {(s.title || "").slice(0, 16)}
                </text>
                <text x="8" y="60" fontFamily="'Inter', sans-serif" fontSize="7.5" fill={isDarkBg ? "#a1a1aa" : "#64748b"}>
                  {(s.desc || "").slice(0, 35)}...
                </text>
              </g>
            ))}

            {/* CTA Button */}
            <rect x="24" y="430" width="180" height="40" rx="20" fill={primary} />
            <text x="114" y="455" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="900" fill="#ffffff" textAnchor="middle">
              CLAIM OFFER NOW →
            </text>

            {/* Starburst Stamp */}
            <g transform="translate(320, 440)">
              <circle cx="25" cy="15" r="28" fill={secondary} stroke={primary} strokeWidth="2" />
              <text x="25" y="12" fontFamily="'Impact', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle">
                TOP
              </text>
              <text x="25" y="24" fontFamily="'Impact', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle">
                RATED
              </text>
            </g>

            {/* Bottom Contact Strip */}
            <rect x="0" y="515" width="400" height="50" fill={secondary} />
            <text x="200" y="545" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="700" fill="#ffffff" textAnchor="middle">
              📍 {contact.slice(0, 52)}
            </text>
          </>
        )}
      </svg>
    );
  }

  // 2. LUXURY FRAMED EDITORIAL
  if (layout === "luxury-framed-editorial") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill={bg} />
        {/* Double Gold Line Border */}
        <rect x="14" y="14" width="372" height="537" fill="none" stroke={primary} strokeWidth="1.5" />
        <rect x="18" y="18" width="364" height="529" fill="none" stroke={primary} strokeWidth="0.75" />
        {/* Corner Flourish Diamonds */}
        <polygon points="14,14 19,14 14,19" fill={primary} />
        <polygon points="386,14 381,14 386,19" fill={primary} />
        <polygon points="14,551 19,551 14,546" fill={primary} />
        <polygon points="386,551 381,551 386,546" fill={primary} />

        {!hideText && (
          <>
            <text x="200" y="44" fontFamily="'Cinzel', serif" fontSize="9.5" fontWeight="800" fill={primary} textAnchor="middle" letterSpacing="2.5">
              EST. 2026 · {brand.toUpperCase()}
            </text>
            <text x="200" y="78" fontFamily="'Playfair Display', serif" fontSize="21" fontWeight="800" fill={textCol} textAnchor="middle">
              {headline.slice(0, 26)}
            </text>
            {headline.length > 26 && (
              <text x="200" y="100" fontFamily="'Playfair Display', serif" fontSize="21" fontWeight="800" fill={textCol} textAnchor="middle">
                {headline.slice(26, 52)}
              </text>
            )}

            {/* Framed Center Image */}
            <image href={heroImg} x="85" y="125" width="230" height="175" preserveAspectRatio="xMidYMid slice" clipPath="url(#lux-clip)" />
            <clipPath id="lux-clip">
              <rect x="85" y="125" width="230" height="175" rx="4" />
            </clipPath>
            <rect x="85" y="125" width="230" height="175" rx="4" fill="none" stroke={primary} strokeWidth="1.5" />

            {/* Gold Seal Medallion */}
            <g transform="translate(65, 270)">
              <circle cx="20" cy="20" r="22" fill={primary} stroke="#ffffff" strokeWidth="1.5" />
              <text x="20" y="18" fontFamily="'Cinzel', serif" fontSize="7" fontWeight="900" fill="#ffffff" textAnchor="middle">
                VERIFIED
              </text>
              <text x="20" y="27" fontFamily="'Inter', sans-serif" fontSize="7" fill="#fef08a" textAnchor="middle">
                ★★★★★
              </text>
            </g>

            {/* Subhead Poetry */}
            <text x="200" y="330" fontFamily="'Lora', serif" fontSize="10" fontStyle="italic" fill={isDarkBg ? "#e2e8f0" : "#475569"} textAnchor="middle">
              "{subhead.slice(0, 60)}"
            </text>

            {/* 3 Step Features */}
            <g transform="translate(45, 360)">
              {steps.slice(0, 3).map((s, idx) => (
                <text key={idx} x="155" y={idx * 24} fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="700" fill={primary} textAnchor="middle">
                  ✦ {(s.title || "").toUpperCase()}
                </text>
              ))}
            </g>

            {/* Luxury Embossed CTA */}
            <rect x="110" y="445" width="180" height="38" rx="4" fill={primary} />
            <text x="200" y="469" fontFamily="'Cinzel', serif" fontSize="10.5" fontWeight="800" fill="#ffffff" textAnchor="middle" letterSpacing="1.5">
              RESERVE VIP EXPERIENCE
            </text>

            {/* Footer Contact */}
            <text x="200" y="520" fontFamily="'Inter', sans-serif" fontSize="8.5" fontWeight="600" fill={primary} textAnchor="middle" letterSpacing="1">
              {contact.slice(0, 50)}
            </text>
          </>
        )}
      </svg>
    );
  }

  // 3. BOLD STARBURST PROMO / RETAIL
  if (layout === "bold-starburst-promo") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill={bg} />
        <rect x="0" y="0" width="400" height="42" fill={secondary} />
        {!hideText && (
          <text x="200" y="27" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="2">
            ★ {brand.toUpperCase()} ★
          </text>
        )}

        {/* Display Headline */}
        {!hideText && (
          <>
            <text x="200" y="78" fontFamily="'Impact', 'Bebas Neue', sans-serif" fontSize="28" fontWeight="900" fill={textCol} textAnchor="middle">
              {headline.slice(0, 22)}
            </text>
            {headline.length > 22 && (
              <text x="200" y="105" fontFamily="'Impact', 'Bebas Neue', sans-serif" fontSize="28" fontWeight="900" fill={textCol} textAnchor="middle">
                {headline.slice(22, 44)}
              </text>
            )}
          </>
        )}

        {/* Center Product Image */}
        <image href={heroImg} x="50" y="125" width="300" height="195" preserveAspectRatio="xMidYMid slice" clipPath="url(#bold-clip)" />
        <clipPath id="bold-clip">
          <rect x="50" y="125" width="300" height="195" rx="12" />
        </clipPath>
        <rect x="50" y="125" width="300" height="195" rx="12" fill="none" stroke={primary} strokeWidth="3" />

        {/* Big Starburst Badge */}
        <g transform="translate(35, 110)">
          <circle cx="25" cy="25" r="32" fill={primary} stroke="#ffffff" strokeWidth="2.5" />
          <text x="25" y="22" fontFamily="'Impact', sans-serif" fontSize="13" fontWeight="900" fill="#ffffff" textAnchor="middle">
            SPECIAL
          </text>
          <text x="25" y="36" fontFamily="'Impact', sans-serif" fontSize="13" fontWeight="900" fill="#ffffff" textAnchor="middle">
            DEAL
          </text>
        </g>

        {!hideText && (
          <>
            {/* Swallowtail Ribbon Banner */}
            <rect x="80" y="305" width="240" height="34" rx="6" fill={primary} />
            <text x="200" y="327" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="900" fill="#ffffff" textAnchor="middle">
              ✦ {offer.slice(0, 32)} ✦
            </text>

            {/* 2 Feature Boxes */}
            <rect x="25" y="358" width="168" height="70" rx="8" fill={isDarkBg ? "#18181b" : "#f8fafc"} stroke={primary} strokeWidth="1.5" />
            <text x="35" y="380" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="900" fill={primary}>
              01 · {steps[0]?.title ? steps[0].title.slice(0, 18) : "Feature One"}
            </text>
            <text x="35" y="400" fontFamily="'Inter', sans-serif" fontSize="8" fill={isDarkBg ? "#a1a1aa" : "#64748b"}>
              {steps[0]?.desc ? steps[0].desc.slice(0, 35) : "Guaranteed top tier experience."}...
            </text>

            <rect x="207" y="358" width="168" height="70" rx="8" fill={isDarkBg ? "#18181b" : "#f8fafc"} stroke={primary} strokeWidth="1.5" />
            <text x="217" y="380" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="900" fill={primary}>
              02 · {steps[1]?.title ? steps[1].title.slice(0, 18) : "Feature Two"}
            </text>
            <text x="217" y="400" fontFamily="'Inter', sans-serif" fontSize="8" fill={isDarkBg ? "#a1a1aa" : "#64748b"}>
              {steps[1]?.desc ? steps[1].desc.slice(0, 35) : "Full customer support daily."}...
            </text>

            {/* Full Width Heavy CTA Button */}
            <rect x="25" y="445" width="350" height="46" rx="10" fill={primary} />
            <text x="200" y="474" fontFamily="'Inter', sans-serif" fontSize="13" fontWeight="900" fill="#ffffff" textAnchor="middle">
              SHOP NOW · GRAB LIMITED PROMO ↗
            </text>

            {/* Footer */}
            <text x="200" y="525" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="700" fill={textCol} textAnchor="middle">
              {contact.slice(0, 50)}
            </text>
          </>
        )}
      </svg>
    );
  }

  // 4. ARCH MEDALLION SHOWCASE
  if (layout === "arch-medallion-showcase") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill={bg} />
        {!hideText && (
          <text x="200" y="32" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="900" fill={primary} textAnchor="middle" letterSpacing="2">
            {brand.toUpperCase()}
          </text>
        )}

        {/* Arch Container Frame */}
        <path d="M 80 55 A 120 120 0 0 1 320 55 L 320 280 L 80 280 Z" fill={isDarkBg ? "#18181b" : "#f1f5f9"} stroke={primary} strokeWidth="2" />
        <image href={heroImg} x="88" y="62" width="224" height="210" preserveAspectRatio="xMidYMid slice" clipPath="url(#arch-clip)" />
        <clipPath id="arch-clip">
          <path d="M 88 62 A 112 112 0 0 1 312 62 L 312 272 L 88 272 Z" />
        </clipPath>

        {!hideText && (
          <>
            {/* Headline Over Arch */}
            <text x="200" y="315" fontFamily="'Outfit', sans-serif" fontSize="20" fontWeight="900" fill={textCol} textAnchor="middle">
              {headline.slice(0, 28)}
            </text>

            {/* Quote Pill */}
            <rect x="75" y="335" width="250" height="28" rx="14" fill={primary} />
            <text x="200" y="353" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="800" fill="#ffffff" textAnchor="middle">
              ✦ {offer.slice(0, 32)} ✦
            </text>

            {/* Subhead */}
            <text x="200" y="390" fontFamily="'Inter', sans-serif" fontSize="9.5" fill={isDarkBg ? "#cbd5e1" : "#475569"} textAnchor="middle">
              {subhead.slice(0, 60)}
            </text>

            {/* Value Propositions */}
            <g transform="translate(40, 420)">
              {steps.slice(0, 3).map((s, idx) => (
                <g key={idx} transform={`translate(${idx * 110}, 0)`}>
                  <circle cx="12" cy="12" r="10" fill={secondary} />
                  <text x="12" y="16" fontFamily="'Inter', sans-serif" fontSize="8" fontWeight="800" fill="#ffffff" textAnchor="middle">
                    ✓
                  </text>
                  <text x="28" y="16" fontFamily="'Inter', sans-serif" fontSize="8.5" fontWeight="800" fill={textCol}>
                    {(s.title || "").slice(0, 14)}
                  </text>
                </g>
              ))}
            </g>

            {/* Capsule CTA */}
            <rect x="110" y="465" width="180" height="40" rx="20" fill={secondary} />
            <text x="200" y="490" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="800" fill="#ffffff" textAnchor="middle">
              BOOK SESSION →
            </text>

            {/* Footer */}
            <text x="200" y="535" fontFamily="'Inter', sans-serif" fontSize="9" fontWeight="700" fill={primary} textAnchor="middle">
              📍 {contact.slice(0, 50)}
            </text>
          </>
        )}
      </svg>
    );
  }

  // 5. ASYMMETRIC CARD GRID (General Default)
  return (
    <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="565" fill={bg} />
      {!hideText && (
        <>
          <text x="24" y="36" fontFamily="'Inter', sans-serif" fontSize="14" fontWeight="900" fill={primary} letterSpacing="1.5">
            {brand.toUpperCase()}
          </text>
          <text x="24" y="65" fontFamily="'Inter', sans-serif" fontSize="21" fontWeight="900" fill={textCol}>
            {headline.slice(0, 18)}
          </text>
          {headline.length > 18 && (
            <text x="24" y="88" fontFamily="'Inter', sans-serif" fontSize="21" fontWeight="900" fill={textCol}>
              {headline.slice(18, 36)}
            </text>
          )}
          <text x="24" y="120" fontFamily="'Inter', sans-serif" fontSize="9" fill={isDarkBg ? "#94a3b8" : "#64748b"}>
            {subhead.slice(0, 42)}
          </text>
        </>
      )}

      {/* Top Right Photo */}
      <image href={heroImg} x="235" y="24" width="140" height="150" preserveAspectRatio="xMidYMid slice" clipPath="url(#asym-clip)" />
      <clipPath id="asym-clip">
        <rect x="235" y="24" width="140" height="150" rx="12" />
      </clipPath>
      <rect x="235" y="24" width="140" height="150" rx="12" fill="none" stroke={primary} strokeWidth="2" />

      {/* Divider */}
      <line x1="24" y1="190" x2="376" y2="190" stroke={primary} strokeWidth="2" />

      {!hideText && (
        <>
          {/* Feature List Cards */}
          {steps.slice(0, 3).map((s, idx) => (
            <g key={idx} transform={`translate(24, ${205 + idx * 62})`}>
              <rect width="352" height="52" rx="8" fill={isDarkBg ? "#18181b" : "#f8fafc"} stroke={isDarkBg ? "#27272a" : "#e2e8f0"} strokeWidth="1" />
              <rect x="12" y="12" width="28" height="28" rx="6" fill={primary} />
              <text x="26" y="29" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="900" fill="#ffffff" textAnchor="middle">
                {s.step || `0${idx + 1}`}
              </text>
              <text x="50" y="25" fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="800" fill={textCol}>
                {(s.title || "").slice(0, 28)}
              </text>
              <text x="50" y="40" fontFamily="'Inter', sans-serif" fontSize="8.5" fill={isDarkBg ? "#a1a1aa" : "#64748b"}>
                {(s.desc || "").slice(0, 50)}
              </text>
            </g>
          ))}

          {/* Action Row */}
          <rect x="24" y="405" width="200" height="42" rx="10" fill={primary} />
          <text x="124" y="431" fontFamily="'Inter', sans-serif" fontSize="12" fontWeight="900" fill="#ffffff" textAnchor="middle">
            BOOK NOW →
          </text>

          <rect x="234" y="405" width="142" height="42" rx="10" fill={secondary} />
          <text x="305" y="430" fontFamily="'Inter', sans-serif" fontSize="9.5" fontWeight="800" fill="#ffffff" textAnchor="middle">
            ★ {offer.slice(0, 16)}
          </text>

          {/* Bottom Bar */}
          <rect x="0" y="505" width="400" height="60" fill={secondary} />
          <text x="200" y="538" fontFamily="'Inter', sans-serif" fontSize="10" fontWeight="700" fill="#ffffff" textAnchor="middle">
            📍 {contact.slice(0, 52)}
          </text>
        </>
      )}
    </svg>
  );
}

export function renderSpecificCanvaSvg(template, primary, secondary, displayHeadline, options = {}) {
  const { hideText = false } = options;
  const id = template?.id;

  // ─── 0. AUTOMATED INDUSTRY ENGINE POSTERS ────────────────────────────────────
  if (template?.isEnginePoster || template?.id?.startsWith("engine-") || template?.layoutStyle) {
    return renderEnginePosterSvg(template, primary, secondary, displayHeadline, options);
  }

  // ─── 1. AZALEA FITNESS & YOGA STUDIO (User Reference Image 3) ────────────────
  if (id === "azalea-fitness") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* White Base */}
        <rect width="400" height="565" fill="#ffffff" />

        {/* Top Header Section */}
        {!hideText && (() => {
          const headline = displayHeadline || "20% OFF AZALEA FITNESS";
          let discTop = "20%";
          let discBot = "OFF";
          let brandTop = "AZALEA";
          let brandBot = "FITNESS";

          const discMatch = headline.match(/(\d+%\s*OFF)/i);
          if (discMatch) {
            const parts = discMatch[1].split(/\s+/);
            discTop = parts[0] || "20%";
            discBot = parts[1] || "OFF";
            const rest = headline.replace(discMatch[0], "").trim();
            if (rest) {
              const bWords = rest.split(/\s+/);
              brandTop = bWords[0] || "AZALEA";
              brandBot = bWords.slice(1).join(" ") || "FITNESS";
            }
          } else {
            const words = headline.split(/\s+/);
            if (words.length >= 3) {
              discTop = words[0];
              discBot = words[1];
              brandTop = words[2];
              brandBot = words.slice(3).join(" ");
            } else if (words.length === 2) {
              brandTop = words[0];
              brandBot = words[1];
            } else {
              brandTop = headline;
              brandBot = "";
            }
          }

          return (
            <g transform="translate(28, 42)">
              {/* Top Left: Discount Callout */}
              <text x="0" y="24" fontFamily="'Permanent Marker', 'Impact', 'Arial Black', sans-serif" fontSize="30" fontWeight="900" fill="#000000" letterSpacing="1">
                {discTop}
              </text>
              {discBot && (
                <text x="0" y="54" fontFamily="'Permanent Marker', 'Impact', 'Arial Black', sans-serif" fontSize="30" fontWeight="900" fill="#000000" letterSpacing="1">
                  {discBot}
                </text>
              )}
              <text x="2" y={discBot ? "74" : "50"} fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="#334155" letterSpacing="0.5">
                {options?.subheadline ? (options.subheadline.includes("·") ? options.subheadline.split("·")[0].trim() : options.subheadline.slice(0, 24)) : "For new members"}
              </text>

              {/* Top Right: Brand Title */}
              <text x="344" y="24" fontFamily="'Permanent Marker', 'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#000000" textAnchor="end" letterSpacing="1.5">
                {brandTop}
              </text>
              {brandBot && (
                <text x="344" y="54" fontFamily="'Permanent Marker', 'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#000000" textAnchor="end" letterSpacing="1.5">
                  {brandBot}
                </text>
              )}
            </g>
          );
        })()}

        {/* Center Artwork: Inverted White Triangle + Orange Watercolor Splatter + Yoga Athlete */}
        <g transform="translate(200, 260) scale(0.95)">
          {/* Orange Watercolor Splatter Organic Paths */}
          <path
            d="M -125 -75 C -155 -35 -165 25 -125 75 C -85 125 -25 145 35 135 C 95 125 145 75 135 15 C 125 -45 85 -95 25 -105 C -35 -115 -95 -115 -125 -75 Z"
            fill={secondary && secondary !== "#ffffff" && secondary !== "#000000" ? secondary : "#ea580c"}
            opacity="0.85"
          />
          <path
            d="M -80 -95 C -25 -125 45 -115 95 -65 C 145 -15 135 65 85 105 C 35 145 -45 135 -95 85 C -145 35 -135 -65 -80 -95 Z"
            fill={primary && primary !== "#000000" && primary !== "#ffffff" ? primary : "#f97316"}
            opacity="0.9"
          />
          <path
            d="M -40 -60 C 15 -85 75 -55 85 5 C 95 65 35 95 -25 85 C -85 75 -95 15 -75 -35 C -55 -85 -95 -35 -40 -60 Z"
            fill="#fb923c"
            opacity="0.8"
          />
          {/* Splatter Dots */}
          <circle cx="-135" cy="-85" r="4.5" fill={primary && primary !== "#000000" && primary !== "#ffffff" ? primary : "#f97316"} />
          <circle cx="-120" cy="-105" r="3" fill={secondary && secondary !== "#ffffff" && secondary !== "#000000" ? secondary : "#ea580c"} />
          <circle cx="125" cy="-70" r="4" fill="#fb923c" />
          <circle cx="140" cy="-50" r="2.5" fill={primary && primary !== "#000000" && primary !== "#ffffff" ? primary : "#f97316"} />
          <circle cx="130" cy="85" r="5" fill={secondary && secondary !== "#ffffff" && secondary !== "#000000" ? secondary : "#ea580c"} />
          <circle cx="-110" cy="95" r="4" fill={primary && primary !== "#000000" && primary !== "#ffffff" ? primary : "#f97316"} />

          {/* Inverted Triangle Frame */}
          <polygon
            points="-110,-75 110,-75 0,115"
            fill="none"
            stroke="#000000"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Yoga Athlete Silhouette */}
          <g transform="translate(0, -10) scale(0.85)">
            {/* Head */}
            <circle cx="16" cy="-42" r="9" fill="#0f172a" />
            {/* Torso */}
            <path
              d="M -15 18 C 0 -15 28 -18 36 12 C 40 28 20 40 5 36 Z"
              fill="#0f172a"
            />
            {/* Legs in Yoga pose (Warrior/Triangle stance) */}
            <path
              d="M 5 32 L -45 82 C -48 85 -55 82 -50 75 L -10 22 Z"
              fill="#0f172a"
            />
            <path
              d="M 18 32 L 65 78 C 70 83 75 78 70 72 L 28 24 Z"
              fill="#0f172a"
            />
            {/* Extended Arms */}
            <path
              d="M 5 -8 L -68 -32 C -74 -35 -70 -42 -64 -38 L -2 -2 Z"
              fill="#0f172a"
            />
            <path
              d="M 22 -6 L 72 -48 C 76 -52 82 -46 76 -40 L 28 4 Z"
              fill="#0f172a"
            />
          </g>
        </g>

        {/* Value Proposition Floating Badges */}
        {!hideText && (
          <g transform="translate(200, 428)">
            {((options?.steps && options.steps.length > 0) ? options.steps : [
              { title: "Free Trial" },
              { title: "Personal Coaching" },
              { title: "Daily Wellness" }
            ]).slice(0, 3).map((s, idx) => {
              const xOffsets = [-115, 0, 115];
              const xPos = xOffsets[idx] || 0;
              const titleText = s.title || `Benefit ${idx + 1}`;
              return (
                <g key={idx} transform={`translate(${xPos}, 0)`}>
                  <rect
                    x="-54"
                    y="-12"
                    width="108"
                    height="24"
                    rx="12"
                    fill="#ffffff"
                    stroke="#e2e8f0"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="4"
                    fontFamily="Inter, sans-serif"
                    fontSize="7.5"
                    fontWeight="700"
                    fill="#0f172a"
                    textAnchor="middle"
                    letterSpacing="0.2"
                  >
                    + {titleText.length > 17 ? titleText.slice(0, 16) + "…" : titleText}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Bottom Banner Section */}
        {!hideText && (() => {
          let openTop = "NOW";
          let openBot = "OPEN";
          if (options?.quote) {
            const cleanQuote = options.quote.includes("·") ? options.quote.split("·")[0].trim() : options.quote;
            const qWords = cleanQuote.split(/\s+/);
            if (qWords.length >= 2) {
              openTop = qWords[0];
              openBot = qWords.slice(1).join(" ");
            } else {
              openTop = cleanQuote;
              openBot = "";
            }
          }
          return (
            <g transform="translate(28, 480)">
              {/* NOW OPEN on Left (Exact match to Image 2) */}
              <text x="0" y="24" fontFamily="'Permanent Marker', 'Impact', 'Arial Black', sans-serif" fontSize={openBot ? "34" : "28"} fontWeight="900" fill="#000000" letterSpacing="1.5">
                {openTop}
              </text>
              {openBot && (
                <text x="0" y="56" fontFamily="'Permanent Marker', 'Impact', 'Arial Black', sans-serif" fontSize="34" fontWeight="900" fill="#000000" letterSpacing="1.5">
                  {openBot}
                </text>
              )}

              {/* Contact & Hours on Right */}
              <g transform="translate(344, 18)">
                <text x="0" y="10" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" fill="#334155" textAnchor="end">
                  4 am to 11 pm
                </text>
                <text x="0" y="24" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" fill="#334155" textAnchor="end">
                  Grove Court, Hawaii
                </text>
                <text x="0" y="38" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" fill="#475569" textAnchor="end">
                  www.azaleafitness.com
                </text>
              </g>
            </g>
          );
        })()}
      </svg>
    );
  }

  // ─── 2. CLIMATE CHANGE AND WILDLIFE (User Reference Image 4) ────────────────
  if (id === "climate-wildlife") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skyGradFull" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="60%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <filter id="softCardShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodColor="#0369a1" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Sky Background */}
        <rect width="400" height="565" fill="url(#skyGradFull)" />

        {/* Soft Decorative Cloud Swirls & Sparkles */}
        <path d="M -20 70 Q 20 40 60 70 Q 100 40 140 70 L 140 90 L -20 90 Z" fill="#ffffff" opacity="0.6" />
        <path d="M 280 40 Q 320 15 360 40 Q 400 20 430 45 L 430 70 L 280 70 Z" fill="#ffffff" opacity="0.6" />
        <path d="M 370 45 C 385 40 400 60 395 80 C 390 100 370 95 365 85" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        <path d="M -10 110 C 20 100 35 130 15 150 C 0 160 -10 140 -5 125" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <text x="60" y="145" fontSize="18" fill="#ffffff" opacity="0.9">✦</text>
        <text x="350" y="160" fontSize="14" fill="#ffffff" opacity="0.9">✦</text>

        {/* Header: CLIMATE CHANGE + AND WILDLIFE Stamp */}
        {!hideText && (() => {
          const words = (displayHeadline || "CLIMATE CHANGE").split(/\s+/);
          const line1 = words.length > 2 ? words.slice(0, Math.ceil(words.length / 2)).join(" ") : (words[0] || "CLIMATE");
          const line2 = words.length > 2 ? words.slice(Math.ceil(words.length / 2)).join(" ") : (words.slice(1).join(" ") || "CHANGE");
          const brandColor = primary && primary !== "#ffffff" ? primary : "#0284c7";
          return (
            <g transform="translate(30, 75)">
              <text x="4" y="34" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="42" fontWeight="900" fill={brandColor} letterSpacing="0.5">
                {line1}
              </text>
              <text x="0" y="30" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="42" fontWeight="900" fill="#ffffff" stroke={brandColor} strokeWidth="2.5" letterSpacing="0.5">
                {line1}
              </text>

              <text x="4" y="79" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="40" fontWeight="900" fill={brandColor} letterSpacing="0.5">
                {line2}
              </text>
              <text x="0" y="75" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="40" fontWeight="900" fill="#ffffff" stroke={brandColor} strokeWidth="2.5" letterSpacing="0.5">
                {line2}
              </text>

              {/* Dark Green Stamp Badge: AND WILDLIFE */}
              <g transform="translate(248, 48)">
                <circle cx="34" cy="34" r="32" fill={secondary && secondary !== "#ffffff" ? secondary : "#0f4a47"} stroke="#34d399" strokeWidth="2" />
                <circle cx="34" cy="34" r="28" fill="none" stroke="#6ee7b7" strokeWidth="1" strokeDasharray="2,2" />
                <text x="34" y="30" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
                  AND
                </text>
                <text x="34" y="44" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="900" fill="#6ee7b7" textAnchor="middle" letterSpacing="0.5">
                  WILDLIFE
                </text>
              </g>
            </g>
          );
        })()}

        {/* Card 1: Top Left - HABITAT LOSS / Step 1 */}
        <g transform="translate(24, 185)">
          <rect width="115" height="185" rx="14" fill="#ffffff" fillOpacity="0.85" stroke="#bae6fd" strokeWidth="1" filter="url(#softCardShadow)" />
          <path d="M 15 28 Q 25 15 40 28 Q 55 18 65 28 Z" fill="#67e8f9" opacity="0.6" />
          {!hideText && (() => {
            const step1 = options?.steps?.[0];
            const title1 = step1?.title || "HABITAT LOSS";
            const words1 = title1.split(/\s+/);
            const w1 = words1[0] || "HABITAT";
            const w2 = words1.slice(1).join(" ") || "";
            return (
              <>
                <text x="14" y="52" fontFamily="'Arial Rounded MT Bold', sans-serif" fontSize="12" fontWeight="900" fill="#0284c7" letterSpacing="0.5">
                  {w1}
                </text>
                {w2 && (
                  <text x="14" y="68" fontFamily="'Arial Rounded MT Bold', sans-serif" fontSize="12" fontWeight="900" fill="#0284c7" letterSpacing="0.5">
                    {w2}
                  </text>
                )}
                <text x="14" y="88" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#334155" fontWeight="500">
                  <tspan x="14" dy="0">{step1?.desc ? step1.desc.slice(0, 24) : "Climate change is"}</tspan>
                  <tspan x="14" dy="9">{step1?.desc ? step1.desc.slice(24, 50) : "altering habitats, forcing"}</tspan>
                  <tspan x="14" dy="9">{step1?.desc ? step1.desc.slice(50, 75) : "wildlife to adapt."}</tspan>
                </text>
              </>
            );
          })()}
          <path d="M 0 160 Q 60 140 115 165 L 115 185 L 0 185 Z" fill="#a3e635" />
          <path d="M 20 168 Q 70 150 115 170 L 115 185 L 20 185 Z" fill="#84cc16" />
        </g>

        {/* Card 2: Top Right - CHANGING MIGRATION PATTERNS / Step 2 */}
        <g transform="translate(150, 185)">
          <rect width="225" height="120" rx="14" fill="#ffffff" fillOpacity="0.85" stroke="#bae6fd" strokeWidth="1" filter="url(#softCardShadow)" />
          {!hideText && (() => {
            const step2 = options?.steps?.[1];
            const title2 = step2?.title || "CHANGING MIGRATION";
            return (
              <>
                <text x="14" y="24" fontFamily="'Arial Rounded MT Bold', sans-serif" fontSize="11" fontWeight="900" fill="#0284c7">
                  {title2}
                </text>
                <text x="14" y="44" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#334155" fontWeight="500">
                  <tspan x="14" dy="0">{step2?.desc ? step2.desc.slice(0, 44) : "Migratory species face disrupted routes and timing,"}</tspan>
                  <tspan x="14" dy="9">{step2?.desc ? step2.desc.slice(44, 90) : "affecting their survival and reproduction cycles."}</tspan>
                </text>
              </>
            );
          })()}
          <path d="M 0 95 Q 110 75 225 95 L 225 120 L 0 120 Z" fill="#86efac" />
          <path d="M 195 40 Q 205 32 215 42 Q 210 30 220 28 Q 208 35 195 40 Z" fill="#0f172a" />
        </g>

        {/* Flying Swallows */}
        <g transform="translate(130, 310)">
          <path d="M 10 15 Q 22 2 35 16 Q 28 4 42 0 Q 26 8 10 15 Z" fill="#0f172a" />
          <path d="M 45 10 Q 55 2 65 12 Q 60 4 72 2 Q 58 7 45 10 Z" fill="#0f172a" />
        </g>

        {/* Card 3: Bottom Right - THREATENED SPECIES / Step 3 */}
        <g transform="translate(150, 320)">
          <rect width="225" height="175" rx="14" fill="#ffffff" fillOpacity="0.85" stroke="#bae6fd" strokeWidth="1" filter="url(#softCardShadow)" />
          {!hideText && (() => {
            const step3 = options?.steps?.[2];
            const title3 = step3?.title || "THREATENED SPECIES";
            return (
              <>
                <text x="14" y="24" fontFamily="'Arial Rounded MT Bold', sans-serif" fontSize="11" fontWeight="900" fill="#0284c7">
                  {title3}
                </text>
                <text x="14" y="42" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#334155" fontWeight="500">
                  <tspan x="14" dy="0">{step3?.desc ? step3.desc.slice(0, 44) : "Iconic species such as polar bears, elephants,"}</tspan>
                  <tspan x="14" dy="9">{step3?.desc ? step3.desc.slice(44, 90) : "and coral reefs are particularly vulnerable."}</tspan>
                </text>
              </>
            );
          })()}
          <path d="M 0 130 Q 110 100 225 120 L 225 175 L 0 175 Z" fill="#4ade80" />
          {/* Green Trees */}
          <path d="M 140 130 C 135 100 155 90 155 80 C 155 90 175 100 170 130 Z" fill="#15803d" />
          <path d="M 165 135 C 160 105 180 95 180 85 C 180 95 200 105 195 135 Z" fill="#166534" />
          <path d="M 120 135 C 115 110 130 100 130 90 C 130 100 145 110 140 135 Z" fill="#16a34a" />
          {/* Resting animal */}
          <g transform="translate(125, 120)">
            <ellipse cx="20" cy="18" rx="16" ry="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="30" cy="14" r="8" fill="#ffffff" />
            <polygon points="26,8 30,2 33,8" fill="#94a3b8" />
            <polygon points="32,8 36,2 38,8" fill="#94a3b8" />
            <circle cx="32" cy="13" r="1" fill="#0f172a" />
            <circle cx="28" cy="13" r="1" fill="#0f172a" />
          </g>
        </g>

        {/* Card 4: Bottom Left - CONSERVATION EFFORTS */}
        <g transform="translate(24, 385)">
          {!hideText && (
            <>
              <text x="0" y="16" fontFamily="'Arial Rounded MT Bold', sans-serif" fontSize="11" fontWeight="900" fill="#0284c7">
                CONSERVATION
              </text>
              <text x="0" y="30" fontFamily="'Arial Rounded MT Bold', sans-serif" fontSize="11" fontWeight="900" fill="#0284c7">
                EFFORTS
              </text>
              <text x="0" y="46" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#334155" fontWeight="500">
                <tspan x="0" dy="0">Support wildlife conservation</tspan>
                <tspan x="0" dy="9">programs, protect natural habitats,</tspan>
                <tspan x="0" dy="9">and reduce your carbon</tspan>
                <tspan x="0" dy="9">footprint to help safeguard</tspan>
                <tspan x="0" dy="9">our planet's biodiversity.</tspan>
              </text>
            </>
          )}
        </g>

        {/* Waving Mascot at bottom meadow */}
        <g transform="translate(170, 435)">
          <path d="M -50 70 Q 50 40 180 50 Q 250 40 280 70 L 280 130 L -50 130 Z" fill="#22c55e" />
          <path d="M -170 80 Q -60 50 80 70 L 80 130 L -170 130 Z" fill="#4ade80" opacity="0.8" />
          <g transform="translate(20, 25)">
            <ellipse cx="25" cy="35" rx="18" ry="22" fill="#fb923c" />
            <ellipse cx="25" cy="40" rx="12" ry="15" fill="#fef08a" />
            <circle cx="25" cy="18" r="16" fill="#fb923c" />
            <polygon points="12,10 16,0 22,8" fill="#ea580c" />
            <polygon points="28,8 34,0 38,10" fill="#ea580c" />
            <circle cx="20" cy="16" r="2" fill="#0f172a" />
            <circle cx="30" cy="16" r="2" fill="#0f172a" />
            <polygon points="24,20 26,20 25,22" fill="#ef4444" />
            <circle cx="5" cy="14" r="5" fill="#fed7aa" />
          </g>
        </g>
      </svg>
    );
  }

  // ─── 3. WE ARE HIRING - LICERIA & CO. (User Reference Image 5) ──────────────
  if (id === "we-are-hiring") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* Crisp White Base */}
        <rect width="400" height="565" fill="#ffffff" />

        {/* Bold Diagonal Cuts: Dark Navy Midnight Top-Right and Lower Section */}
        <polygon points="200,0 400,0 400,240 270,160" fill={primary && primary !== "#ffffff" ? primary : "#0f172a"} />
        <path d="M 400 160 L 400 565 L 0 565 L 0 530 Q 180 540 240 460 L 400 380 Z" fill={primary && primary !== "#ffffff" ? primary : "#0f172a"} />

        {/* Faint Architectural Skyline Guidelines */}
        <rect x="0" y="0" width="230" height="400" fill="#f8fafc" opacity="0.4" />
        <line x1="40" y1="40" x2="40" y2="350" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="90" y1="20" x2="90" y2="350" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="150" y1="50" x2="150" y2="350" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />

        {/* Brand Pill Badge: Liceria & Co. */}
        <g transform="translate(0, 26)">
          <path d="M 0 0 L 130 0 C 142 0 142 26 130 26 L 0 26 Z" fill={primary && primary !== "#ffffff" ? primary : "#0f172a"} />
          {!hideText && (
            <text x="65" y="17" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
              Liceria &amp; Co.
            </text>
          )}
        </g>

        {/* Giant Condensed Headline: WE ARE HIRING */}
        {!hideText && (() => {
          const words = (displayHeadline || "WE ARE HIRING").split(/\s+/);
          const line1 = words.length > 2 ? words.slice(0, 2).join(" ") : (words[0] || "WE ARE");
          const line2 = words.length > 2 ? words.slice(2).join(" ") : (words.slice(1).join(" ") || "HIRING");
          return (
            <g transform="translate(32, 105)">
              <text x="0" y="32" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="46" fontWeight="900" fill={primary && primary !== "#ffffff" ? primary : "#0f172a"} letterSpacing="-1">
                {line1}
              </text>
              <text x="0" y="80" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="46" fontWeight="900" fill={primary && primary !== "#ffffff" ? primary : "#0f172a"} letterSpacing="-1">
                {line2}
              </text>
            </g>
          );
        })()}

        {/* Intro Subtitle Description */}
        {!hideText && (
          <g transform="translate(32, 205)">
            <text x="0" y="12" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="#1e293b">
              {(() => {
                const sub = options?.subheadline || "We Are Hiring exceptional talent to join a team committed to quality and innovation";
                const words = sub.split(" ");
                const lines = [];
                let curLine = "";
                words.forEach((w) => {
                  if ((curLine + " " + w).trim().length > 25) {
                    lines.push(curLine.trim());
                    curLine = w;
                  } else {
                    curLine = (curLine + " " + w).trim();
                  }
                });
                if (curLine) lines.push(curLine.trim());
                return lines.slice(0, 4).map((line, idx) => (
                  <tspan key={idx} x="0" dy={idx === 0 ? 0 : 12}>{line}</tspan>
                ));
              })()}
            </text>
          </g>
        )}

        {/* OPEN POSITION Capsule Pill */}
        <g transform="translate(32, 272)">
          <rect width="115" height="24" rx="12" fill="#0f172a" />
          {!hideText && (
            <text x="57" y="16" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
              OPEN POSITION
            </text>
          )}
        </g>

        {/* Checkmark Checklist */}
        <g transform="translate(32, 312)">
          {(() => {
            const defaultJobs = ["Web Developer", "Sales Marketing", "Graphic Designer", "Operations Supervisor"];
            const jobItems = (options?.steps && options.steps.length > 0 ? options.steps : defaultJobs)
              .slice(0, 4)
              .map((s, idx) => (typeof s === "string" ? s : (s.title || `Position ${idx + 1}`)));
            return jobItems.map((job, idx) => (
              <g key={idx} transform={`translate(0, ${idx * 24})`}>
                <circle cx="8" cy="8" r="8" fill="#0f172a" />
                <path d="M 4 8 L 7 11 L 12 5" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                {!hideText && (
                  <text x="24" y="12" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="#0f172a">
                    {job.length > 22 ? job.slice(0, 21) + "…" : job}
                  </text>
                )}
              </g>
            ));
          })()}
        </g>

        {/* Circular Team Photo Frame */}
        <g transform="translate(265, 345)">
          <defs>
            <clipPath id="hiringCircleClipFull">
              <circle cx="0" cy="0" r="105" />
            </clipPath>
          </defs>
          <circle cx="0" cy="0" r="112" fill="none" stroke="#0f172a" strokeWidth="14" />
          <g clipPath="url(#hiringCircleClipFull)">
            <rect x="-105" y="-105" width="210" height="210" fill="#e2e8f0" />
            <rect x="-105" y="-105" width="100" height="210" fill="#64748b" opacity="0.3" />
            {/* Office Workers Silhouette/Graphics */}
            <circle cx="-35" cy="-25" r="28" fill="#1e293b" />
            <circle cx="-35" cy="-20" r="22" fill="#fed7aa" />
            <path d="M -55 5 C -55 -25 -15 -25 -15 5 Z" fill="#0f172a" />
            <path d="M -60 70 C -60 20 -10 20 -10 70 Z" fill="#334155" />
            <line x1="-35" y1="20" x2="-35" y2="70" stroke="#0284c7" strokeWidth="3" />
            <circle cx="35" cy="-20" r="26" fill="#1e293b" />
            <circle cx="35" cy="-16" r="20" fill="#fcd34d" />
            <rect x="22" y="-20" width="10" height="8" rx="2" fill="none" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="36" y="-20" width="10" height="8" rx="2" fill="none" stroke="#0f172a" strokeWidth="1.5" />
            <line x1="32" y1="-16" x2="36" y2="-16" stroke="#0f172a" strokeWidth="1.5" />
            <path d="M 10 70 C 10 15 60 15 60 70 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="35" y1="20" x2="35" y2="70" stroke="#0284c7" strokeWidth="3" />
            <rect x="-105" y="65" width="210" height="40" fill="#475569" />
            <rect x="15" y="45" width="18" height="24" rx="3" fill="#ffffff" />
            <rect x="12" y="42" width="24" height="6" rx="2" fill="#0f172a" />
          </g>
        </g>

        {/* Modern 3-Dots Accents */}
        <g transform="translate(365, 120)">
          <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
          <circle cx="0" cy="20" r="4.5" fill="#ffffff" />
          <circle cx="0" cy="40" r="4.5" fill="#ffffff" />
        </g>
        <g transform="translate(310, 535)">
          <circle cx="0" cy="0" r="4.5" fill="#ffffff" opacity="0.6" />
          <circle cx="16" cy="0" r="4.5" fill="#ffffff" opacity="0.6" />
          <circle cx="32" cy="0" r="4.5" fill="#ffffff" opacity="0.6" />
        </g>

        {/* APPLY NOW Capsule Button */}
        <g transform="translate(32, 435)">
          <rect width="115" height="26" rx="13" fill="#0f172a" />
          {!hideText && (
            <text x="57" y="17" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
              APPLY NOW
            </text>
          )}
        </g>

        {/* Footer: Send Your Resume To Us */}
        <g transform="translate(32, 485)">
          {!hideText && (
            <text x="0" y="10" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="600" fill="#94a3b8">
              Send Your Resume To Us :
            </text>
          )}
          <g transform="translate(0, 18)">
            <circle cx="12" cy="12" r="12" fill="#ffffff" />
            <path d="M 6 8 L 12 13 L 18 8 M 6 8 L 6 16 L 18 16 L 18 8 Z" stroke="#0f172a" strokeWidth="1.5" fill="none" />
            {!hideText && (
              <text x="32" y="16" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="#ffffff">
                hello@reallygreatsite.com
              </text>
            )}
          </g>
        </g>
      </svg>
    );
  }

  // ─── 4. RETRO Y2K WONDER POSTER (User Reference Image 2) ────────────────────
  if (id === "retro-window-poster") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* Mint Grid Background */}
        <rect width="400" height="565" fill="#5eead4" />
        <defs>
          <pattern id="mintGrid" width="16" height="16" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="16" y2="0" stroke="#2dd4bf" strokeWidth="1" />
            <line x1="0" y1="0" x2="0" y2="16" stroke="#2dd4bf" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="565" fill="url(#mintGrid)" opacity="0.7" />

        {/* Floating Icons: Sparkles */}
        <g transform="translate(28, 25)">
          <polygon points="12,2 15,10 23,10 17,15 19,23 12,18 5,23 7,15 1,10 9,10" fill="#fef08a" stroke="#1e293b" strokeWidth="1" />
          <polygon points="32,20 34,25 39,25 35,28 36,33 32,30 28,33 29,28 25,25 30,25" fill="#c084fc" stroke="#1e293b" strokeWidth="0.8" />
        </g>

        {!hideText && (
          <>
            {/* Window 1: Exemplify (Blue title bar) */}
            <g transform="translate(90, 20)">
              <rect width="280" height="65" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
              <path d="M 0 6 C 0 2.7 2.7 0 6 0 L 274 0 C 277.3 0 280 2.7 280 6 L 280 18 L 0 18 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="2" />
              <circle cx="10" cy="9" r="3" fill="#ef4444" />
              <circle cx="18" cy="9" r="3" fill="#eab308" />
              <circle cx="26" cy="9" r="3" fill="#22c55e" />
              <text x="140" y="38" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill="#1e293b" textAnchor="middle">
                Exemplify
              </text>
              <text x="140" y="52" fontFamily="Inter, sans-serif" fontSize="7" fill="#64748b" textAnchor="middle">
                Real-life examples make ideas relatable.
              </text>
            </g>

            {/* Window 2: Show (White title bar) */}
            <g transform="translate(24, 98)">
              <rect width="260" height="60" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
              <path d="M 0 6 C 0 2.7 2.7 0 6 0 L 254 0 C 257.3 0 260 2.7 260 6 L 260 16 L 0 16 Z" fill="#f1f5f9" stroke="#1e293b" strokeWidth="2" />
              <text x="130" y="35" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="900" fill="#1e293b" textAnchor="middle">
                Show
              </text>
              <text x="130" y="48" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b" textAnchor="middle">
                Add eye-catching images to make info memorable.
              </text>
            </g>

            {/* Main Center Window: YOUR WONDER POSTER TOPIC (Pink Window) */}
            <g transform="translate(70, 175)">
              <rect width="260" height="150" rx="8" fill="#fdf2f8" stroke="#1e293b" strokeWidth="2.5" />
              <path d="M 0 8 C 0 3.5 3.5 0 8 0 L 252 0 C 256.5 0 260 3.5 260 8 L 260 22 L 0 22 Z" fill={primary && primary !== "#ec4899" ? primary : "#f472b6"} stroke="#1e293b" strokeWidth="2.5" />
              <text x="15" y="15" fontFamily="sans-serif" fontSize="9" fontWeight="bold" fill="#ffffff">✕  □  —</text>
              
              {(() => {
                const words = (displayHeadline || "YOUR WONDER POSTER TOPIC").split(/\s+/);
                const l1 = words.length > 2 ? words.slice(0, Math.ceil(words.length / 2)).join(" ") : (words[0] || "YOUR WONDER");
                const l2 = words.length > 2 ? words.slice(Math.ceil(words.length / 2)).join(" ") : (words.slice(1).join(" ") || "POSTER TOPIC");
                return (
                  <>
                    <text x="130" y="65" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="900" fill="#1e293b" textAnchor="middle">
                      {l1}
                    </text>
                    <text x="130" y="88" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="900" fill="#1e293b" textAnchor="middle">
                      {l2}
                    </text>
                  </>
                );
              })()}
              <text x="130" y="112" fontFamily="Inter, sans-serif" fontSize="8" fill="#be185d" textAnchor="middle">
                The subtitle of your topic goes here.
              </text>
            </g>
          </>
        )}

        {/* Loopy Blue Doodle Arrow */}
        <path d="M 335 250 C 370 240 375 290 350 295 C 330 300 310 270 290 280" stroke="#0284c7" strokeWidth="4" fill="none" strokeLinecap="round" />
        <polygon points="285,275 285,288 298,284" fill="#0284c7" />

        {!hideText && (
          <>
            {/* Bottom Windows: Define, Quote, Cite */}
            <g transform="translate(24, 345)">
              <rect width="130" height="110" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
              <path d="M 0 6 C 0 2.7 2.7 0 6 0 L 124 0 C 127.3 0 130 2.7 130 6 L 130 16 L 0 16 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="2" />
              <text x="65" y="45" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="bold" fill="#1e293b" textAnchor="middle">Define</text>
              <text x="65" y="65" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b" textAnchor="middle">Share what your</text>
              <text x="65" y="77" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b" textAnchor="middle">topic is about.</text>
            </g>

            <g transform="translate(170, 370)">
              <rect width="140" height="95" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
              <path d="M 0 6 C 0 2.7 2.7 0 6 0 L 134 0 C 137.3 0 140 2.7 140 6 L 140 16 L 0 16 Z" fill="#bef264" stroke="#1e293b" strokeWidth="2" />
              <text x="70" y="42" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="bold" fill="#1e293b" textAnchor="middle">Quote</text>
              <text x="70" y="60" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b" textAnchor="middle">Highlight key insights.</text>
            </g>
          </>
        )}

        {/* 3D Isometric Pastel Cube */}
        <g transform="translate(325, 410)">
          <polygon points="25,5 45,15 25,25 5,15" fill="#f472b6" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="5,15 25,25 25,45 5,35" fill="#60a5fa" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="25,25 45,15 45,35 25,45" fill="#fde047" stroke="#1e293b" strokeWidth="1.5" />
        </g>
      </svg>
    );
  }

  // ─── 5. CAFE DRINKS & BAKES MENU POSTER ─────────────────────────────────────
  if (id === "lumina-roastery") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* Warm Espresso Blackboard Background */}
        <rect width="400" height="565" fill="#2c1810" />
        <rect x="12" y="12" width="376" height="541" rx="8" fill="#1f110b" stroke="#543310" strokeWidth="2" strokeDasharray="6 3" />

        {/* Cafe Header & Coffee Cup Illustration */}
        <g transform="translate(24, 30)">
          <circle cx="176" cy="35" r="28" fill="#543310" />
          <text x="176" y="44" fontSize="24" textAnchor="middle">☕</text>
          {!hideText && (
            <>
              <text x="176" y="78" fontFamily="Georgia, serif" fontSize="18" fontWeight="bold" fill="#fef3c7" textAnchor="middle" letterSpacing="2">
                {displayHeadline || "LUMINA ARTISAN CAFE"}
              </text>
              <text x="176" y="94" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" fill={primary || "#f59e0b"} textAnchor="middle" letterSpacing="3">
                SPECIALTY COFFEE &amp; DAILY BAKES MENU
              </text>
            </>
          )}
        </g>

        {/* Divider Ribbon */}
        <line x1="40" y1="140" x2="360" y2="140" stroke="#f59e0b" strokeWidth="1" />

        {!hideText && (
          <>
            {/* Menu Section 1: Specialty Coffee */}
            <g transform="translate(36, 160)">
              <text x="0" y="12" fontFamily="Georgia, serif" fontSize="12" fontWeight="bold" fill="#f59e0b">
                ✦ SPECIALTY BREWS
              </text>
              <g transform="translate(0, 26)" fontSize="9" fontFamily="Inter, sans-serif">
                <text x="0" y="10" fontWeight="bold" fill="#ffffff">Ethiopian Geisha Pour Over</text>
                <text x="328" y="10" fontWeight="bold" fill="#f59e0b" textAnchor="end">$5.75</text>
                <text x="0" y="22" fontSize="7" fill="#a89a8c">Notes of jasmine, peach &amp; bergamot</text>

                <text x="0" y="44" fontWeight="bold" fill="#ffffff">Velvet Honey Oat Cortado</text>
                <text x="328" y="44" fontWeight="bold" fill="#f59e0b" textAnchor="end">$4.75</text>
                <text x="0" y="56" fontSize="7" fill="#a89a8c">Double espresso, raw honey &amp; oat milk</text>

                <text x="0" y="78" fontWeight="bold" fill="#ffffff">Cold Brew Reserve Sphere</text>
                <text x="328" y="78" fontWeight="bold" fill="#f59e0b" textAnchor="end">$5.50</text>
                <text x="0" y="90" fontSize="7" fill="#a89a8c">20-hour slow steeped over artisan ice</text>
              </g>
            </g>

            {/* Menu Section 2: Fresh French Bakery */}
            <g transform="translate(36, 290)">
              <text x="0" y="12" fontFamily="Georgia, serif" fontSize="12" fontWeight="bold" fill="#f59e0b">
                ✦ FRESH BAKERY &amp; PASTRIES
              </text>
              <g transform="translate(0, 26)" fontSize="9" fontFamily="Inter, sans-serif">
                <text x="0" y="10" fontWeight="bold" fill="#ffffff">Pistachio Rose Croissant</text>
                <text x="328" y="10" fontWeight="bold" fill="#f59e0b" textAnchor="end">$4.75</text>
                <text x="0" y="22" fontSize="7" fill="#a89a8c">French butter lamination, pistachio frangipane</text>

                <text x="0" y="44" fontWeight="bold" fill="#ffffff">Cardamom Morning Bun</text>
                <text x="328" y="44" fontWeight="bold" fill="#f59e0b" textAnchor="end">$4.50</text>
                <text x="0" y="56" fontSize="7" fill="#a89a8c">Laminated brioche with orange zest sugar</text>

                <text x="0" y="78" fontWeight="bold" fill="#ffffff">Artisan Wild Levain Sourdough</text>
                <text x="328" y="78" fontWeight="bold" fill="#f59e0b" textAnchor="end">$8.50</text>
                <text x="0" y="90" fontSize="7" fill="#a89a8c">Slow fermented organic hearth country loaf</text>
              </g>
            </g>
          </>
        )}

        {/* Footer: Opening Hours Box */}
        <g transform="translate(36, 430)">
          <rect x="0" y="0" width="328" height="85" rx="8" fill="#3a1e12" stroke="#543310" strokeWidth="1" />
          {!hideText && (
            <g transform="translate(18, 22)">
              <text x="0" y="12" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#f59e0b" letterSpacing="1">
                ROASTED FRESH EVERY MORNING
              </text>
              <text x="0" y="30" fontFamily="Georgia, serif" fontSize="14" fontWeight="bold" fill="#ffffff">
                Open Daily: 6:30 AM – 7:30 PM
              </text>
              <text x="0" y="48" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#fef3c7" opacity="0.8">
                Counter Pickup &amp; Table Reservations: 1800 586 4621
              </text>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ─── 6. 2024 BUSINESS CONFERENCE ────────────────────────────────────────────
  if (id === "business-conference-2024") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill="#1e293b" />

        {/* Top White & Blue Slanted Section */}
        <polygon points="0,0 400,0 400,200 0,260" fill="#ffffff" />
        <polygon points="0,260 400,200 400,240 0,300" fill="#0284c7" />

        {/* Logo & Headline */}
        {!hideText && (
          <>
            <g transform="translate(28, 25)">
              <text x="0" y="15" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill={primary || "#0284c7"}>
                BORCELLE
              </text>
              {(() => {
                const confWords = (displayHeadline || "2024 BUSINESS Conference").split(/\s+/);
                const confYear = confWords[0] || "2024";
                const confTitle = confWords[1] || "BUSINESS";
                const confSub = confWords.slice(2).join(" ") || "Conference";
                return (
                  <>
                    <text x="0" y="48" fontFamily="Inter, sans-serif" fontSize="28" fontWeight="900" fill="#0f172a">
                      {confYear}
                    </text>
                    <text x="0" y="76" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="900" fill="#1e293b">
                      {confTitle}
                    </text>
                    <text x="0" y="102" fontFamily="Georgia, serif" fontStyle="italic" fontSize="22" fontWeight="bold" fill={primary || "#0284c7"}>
                      {confSub}
                    </text>
                  </>
                );
              })()}
            </g>

            {/* Date & Time block */}
            <g transform="translate(290, 30)">
              <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill="#38bdf8">
                25 MAY
              </text>
              <text x="0" y="28" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="bold" fill="#94a3b8">
                THURSDAY
              </text>
              <text x="0" y="44" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill="#38bdf8">
                09 - 03
              </text>
              <text x="0" y="56" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="bold" fill="#94a3b8">
                AM · PM
              </text>
            </g>
          </>
        )}

        {/* Keynote Speakers Row */}
        <g transform="translate(24, 345)">
          {/* Speaker 1 */}
          <g transform="translate(10, 0)">
            <circle cx="36" cy="36" r="32" fill="#ffffff" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="36" cy="36" r="28" fill="#0f172a" />
            <circle cx="36" cy="28" r="11" fill="#fed7aa" />
            <path d="M 22 56 C 22 44 30 40 36 40 C 42 40 50 44 50 56 Z" fill="#38bdf8" />
            {!hideText && (
              <>
                <text x="36" y="82" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#ffffff" textAnchor="middle">
                  {options?.steps?.[0]?.title || "AARON LOEB"}
                </text>
                <text x="36" y="93" fontFamily="Inter, sans-serif" fontSize="6" fill="#94a3b8" textAnchor="middle">
                  {options?.steps?.[0]?.desc?.includes("—") ? options.steps[0].desc.split("—")[0].trim() : (options?.steps?.[0]?.desc || "Creative Director")}
                </text>
              </>
            )}
          </g>

          {/* Speaker 2 */}
          <g transform="translate(136, 0)">
            <circle cx="36" cy="36" r="32" fill="#ffffff" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="36" cy="36" r="28" fill="#0f172a" />
            <circle cx="36" cy="28" r="11" fill="#fed7aa" />
            <path d="M 22 56 C 22 44 30 40 36 40 C 42 40 50 44 50 56 Z" fill="#e2e8f0" />
            {!hideText && (
              <>
                <text x="36" y="82" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#ffffff" textAnchor="middle">
                  {options?.steps?.[1]?.title || "AVERY DAVIS"}
                </text>
                <text x="36" y="93" fontFamily="Inter, sans-serif" fontSize="6" fill="#94a3b8" textAnchor="middle">
                  {options?.steps?.[1]?.desc?.includes("—") ? options.steps[1].desc.split("—")[0].trim() : (options?.steps?.[1]?.desc || "Co-Founder")}
                </text>
              </>
            )}
          </g>

          {/* Speaker 3 */}
          <g transform="translate(262, 0)">
            <circle cx="36" cy="36" r="32" fill="#ffffff" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="36" cy="36" r="28" fill="#0f172a" />
            <circle cx="36" cy="28" r="11" fill="#fed7aa" />
            <path d="M 22 56 C 22 44 30 40 36 40 C 42 40 50 44 50 56 Z" fill="#38bdf8" />
            {!hideText && (
              <>
                <text x="36" y="82" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#ffffff" textAnchor="middle">
                  {options?.steps?.[2]?.title || "DREW FEIG"}
                </text>
                <text x="36" y="93" fontFamily="Inter, sans-serif" fontSize="6" fill="#94a3b8" textAnchor="middle">
                  {options?.steps?.[2]?.desc?.includes("—") ? options.steps[2].desc.split("—")[0].trim() : (options?.steps?.[2]?.desc || "Founder & CEO")}
                </text>
              </>
            )}
          </g>
        </g>

        {/* Footer Contact */}
        <g transform="translate(24, 490)">
          <rect width="352" height="48" rx="8" fill="#0f172a" />
          {!hideText && (
            <>
              <text x="24" y="28" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="bold" fill="#ffffff">
                📞 +123-456-7890
              </text>
              <text x="328" y="28" fontFamily="Inter, sans-serif" fontSize="8.5" fill="#94a3b8" textAnchor="end">
                📍 123 Anywhere St., Any City
              </text>
            </>
          )}
        </g>
      </svg>
    );
  }

  // ─── 7. HOSPITAL & CLINICAL CARE POSTER (auracare-medical) ───────────────────
  if (id === "auracare-medical") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill="#f0fdfa" />
        <defs>
          <pattern id="medGridFull" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 12 8 L 12 16 M 8 12 L 16 12" stroke="#ccfbf1" strokeWidth="1.5" strokeLinecap="round" />
          </pattern>
        </defs>
        <rect width="400" height="240" fill="url(#medGridFull)" />

        <rect width="400" height="50" fill="#042f2e" />
        {!hideText && (
          <>
            <text x="24" y="32" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="900" fill="#5eead4" letterSpacing="1">
              AURACARE INSTITUTE
            </text>
            <rect x="270" y="14" width="110" height="22" rx="11" fill="#0f766e" />
            <text x="325" y="29" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="#ffffff" textAnchor="middle">
              24/7 EMERGENCY
            </text>
          </>
        )}

        <g transform="translate(24, 65)">
          <rect x="0" y="0" width="352" height="150" rx="16" fill="#0f766e" />
          <g transform="translate(210, 10)">
            <rect x="0" y="0" width="125" height="130" rx="12" fill="#ffffff" />
            <circle cx="62" cy="45" r="24" fill="#fed7aa" />
            <path d="M 28 115 C 28 85 45 76 62 76 C 79 76 96 85 96 115 Z" fill="#f8fafc" stroke="#042f2e" strokeWidth="2" />
            <path d="M 50 82 L 54 96 L 62 96 L 70 96 L 74 82" stroke="#0f766e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="62" cy="100" r="5" fill="#0d9488" />
            <path d="M 42 35 C 42 20 82 20 82 35 Z" fill="#1e293b" />
            <rect x="10" y="112" width="105" height="12" rx="4" fill="#ccfbf1" />
            {!hideText && (
              <text x="62" y="121" fontFamily="Inter, sans-serif" fontSize="6.5" fontWeight="bold" fill="#0f766e" textAnchor="middle">
                DR. SARAH CHEN, MD
              </text>
            )}
          </g>

          {!hideText && (
            <g transform="translate(20, 30)">
              {(() => {
                const medWords = (displayHeadline || "PRECISION HEALTHCARE").split(/\s+/);
                const med1 = medWords.length > 1 ? medWords.slice(0, Math.ceil(medWords.length / 2)).join(" ") : (medWords[0] || "PRECISION");
                const med2 = medWords.length > 1 ? medWords.slice(Math.ceil(medWords.length / 2)).join(" ") : "HEALTHCARE";
                return (
                  <>
                    <text x="0" y="0" fontFamily="Inter, sans-serif" fontSize="18" fontWeight="900" fill="#ffffff" letterSpacing="-0.5">
                      {med1}
                    </text>
                    <text x="0" y="24" fontFamily="Inter, sans-serif" fontSize="18" fontWeight="900" fill="#5eead4" letterSpacing="-0.5">
                      {med2}
                    </text>
                  </>
                );
              })()}
              <text x="0" y="46" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#ccfbf1">
                Compassionate clinical care &amp;
              </text>
              <text x="0" y="58" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#ccfbf1">
                next-generation robotic surgery.
              </text>
            </g>
          )}
        </g>

        {/* Clinical Centers */}
        <g transform="translate(24, 230)">
          {!hideText && (
            <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="bold" fill="#042f2e" letterSpacing="0.5">
              OUR SPECIALIZED CLINICAL CENTERS
            </text>
          )}
          <g transform="translate(0, 26)">
            <rect x="0" y="0" width="110" height="75" rx="10" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
            <circle cx="20" cy="20" r="10" fill="#ccfbf1" />
            <text x="20" y="24" fontSize="10" textAnchor="middle">❤️</text>
            {!hideText && (
              <>
                <text x="12" y="44" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#042f2e">
                  {options?.steps?.[0]?.title || "Cardiology"}
                </text>
                <text x="12" y="58" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b">
                  {options?.steps?.[0]?.desc?.slice(0, 18) || "ICU & Stenting"}
                </text>
              </>
            )}

            <rect x="120" y="0" width="110" height="75" rx="10" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
            <circle cx="140" cy="20" r="10" fill="#ccfbf1" />
            <text x="140" y="24" fontSize="10" textAnchor="middle">🧠</text>
            {!hideText && (
              <>
                <text x="132" y="44" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#042f2e">
                  {options?.steps?.[1]?.title || "Neurology"}
                </text>
                <text x="132" y="58" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b">
                  {options?.steps?.[1]?.desc?.slice(0, 18) || "Robotic Spine"}
                </text>
              </>
            )}

            <rect x="240" y="0" width="110" height="75" rx="10" fill="#ffffff" stroke="#99f6e4" strokeWidth="1" />
            <circle cx="260" cy="20" r="10" fill="#ccfbf1" />
            <text x="260" y="24" fontSize="10" textAnchor="middle">👶</text>
            {!hideText && (
              <>
                <text x="252" y="44" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#042f2e">
                  {options?.steps?.[2]?.title || "Pediatrics"}
                </text>
                <text x="252" y="58" fontFamily="Inter, sans-serif" fontSize="6.5" fill="#64748b">
                  {options?.steps?.[2]?.desc?.slice(0, 18) || "Level III NICU"}
                </text>
              </>
            )}
          </g>
        </g>

        {/* Emergency Dispatch Hotline Box */}
        <g transform="translate(24, 350)">
          <rect x="0" y="0" width="352" height="95" rx="12" fill="#042f2e" />
          {!hideText && (
            <g transform="translate(18, 22)">
              <text x="0" y="10" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#5eead4" letterSpacing="1">
                CALL HOSPITAL HOTLINE
              </text>
              <text x="0" y="32" fontFamily="Inter, sans-serif" fontSize="18" fontWeight="900" fill="#ffffff" letterSpacing="0.5">
                1800 999 4325
              </text>
              <text x="0" y="52" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#99f6e4">
                Board-Certified On-Call Doctors Available 24 Hours / 365 Days
              </text>
            </g>
          )}
        </g>

        <rect y="465" width="400" height="100" fill="#0f766e" />
        {!hideText && (
          <g transform="translate(24, 490)">
            <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="bold" fill="#ffffff">
              AuraCare Medical Institute &amp; Health Sciences
            </text>
            <text x="0" y="30" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#ccfbf1">
              Certified Center of Clinical Excellence and Medical Innovation · Worldwide
            </text>
          </g>
        )}
      </svg>
    );
  }

  // ─── 8. RESORT & LUXURY HOTEL (grand-azure-hotel or grand-azure-resort) ───
  if (id === "grand-azure-hotel" || id === "grand-azure-resort") {
    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* Deep Ocean Base */}
        <rect width="400" height="565" fill="#0f172a" />
        <defs>
          <linearGradient id="azureWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Ocean Waves Accent */}
        <path d="M 0 60 Q 120 20 240 70 Q 340 110 400 40 L 400 160 L 0 160 Z" fill="url(#azureWaveGrad)" />
        <path d="M 0 120 Q 150 70 280 130 Q 360 160 400 110 L 400 180 L 0 180 Z" fill="#0284c7" opacity="0.15" />

        {!hideText && (
          <g transform="translate(28, 25)">
            <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill={primary || "#38bdf8"} letterSpacing="2">
              THE GRAND AZURE
            </text>
            <text x="0" y="52" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="900" fill="#ffffff" letterSpacing="-0.5">
              {displayHeadline || "EXPERIENCE THE AZURE"}
            </text>
            <text x="0" y="74" fontFamily="Inter, sans-serif" fontSize="8.5" fill="#94a3b8">
              Coastal penthouse suites, overwater bungalows &amp; Michelin-caliber dining.
            </text>
          </g>
        )}

        {/* 3 Luxury Amenity Cards */}
        <g transform="translate(28, 150)">
          {/* Card 1 */}
          <rect x="0" y="0" width="344" height="65" rx="10" fill="#1e293b" fillOpacity="0.85" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.4" />
          <circle cx="34" cy="32" r="18" fill="#0284c7" fillOpacity="0.3" />
          <text x="34" y="38" fontSize="16" textAnchor="middle">🌊</text>
          {!hideText && (
            <>
              <text x="68" y="28" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="bold" fill="#ffffff">
                Oceanfront Suites
              </text>
              <text x="68" y="44" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#94a3b8">
                Private infinity plunge pools &amp; terrace cocktail bars.
              </text>
            </>
          )}

          {/* Card 2 */}
          <g transform="translate(0, 78)">
            <rect x="0" y="0" width="344" height="65" rx="10" fill="#1e293b" fillOpacity="0.85" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.4" />
            <circle cx="34" cy="32" r="18" fill="#0284c7" fillOpacity="0.3" />
            <text x="34" y="38" fontSize="16" textAnchor="middle">🌿</text>
            {!hideText && (
              <>
                <text x="68" y="28" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="bold" fill="#ffffff">
                  Wellness Spa
                </text>
                <text x="68" y="44" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#94a3b8">
                  Thermal hydrotherapy &amp; signature botanical rituals.
                </text>
              </>
            )}
          </g>

          {/* Card 3 */}
          <g transform="translate(0, 156)">
            <rect x="0" y="0" width="344" height="65" rx="10" fill="#1e293b" fillOpacity="0.85" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.4" />
            <circle cx="34" cy="32" r="18" fill="#0284c7" fillOpacity="0.3" />
            <text x="34" y="38" fontSize="16" textAnchor="middle">🍽️</text>
            {!hideText && (
              <>
                <text x="68" y="28" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="bold" fill="#ffffff">
                  Michelin Dining
                </text>
                <text x="68" y="44" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#94a3b8">
                  Farm-to-table coastal cuisine and sunset ocean lounge.
                </text>
              </>
            )}
          </g>
        </g>

        {/* Footer Booking Banner */}
        <g transform="translate(28, 435)">
          <rect width="344" height="52" rx="10" fill="#0369a1" />
          {!hideText && (
            <>
              <text x="172" y="22" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="bold" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
                THE GRAND AZURE RESORT &amp; SPA
              </text>
              <text x="172" y="38" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#bae6fd" textAnchor="middle">
                VIP Reservations &amp; Airport Concierge: 1800 298 7321
              </text>
            </>
          )}
        </g>
      </svg>
    );
  }

  // ─── 9. DIGITAL MARKETING WORKSHOP (digital-marketing-workshop) ─────────────
  if (id === "digital-marketing-workshop") {
    const brandPrimary = primary && primary !== "#ffffff" ? primary : "#9333ea";
    const brandSecondary = secondary && secondary !== "#ffffff" ? secondary : "#0d9488";
    
    // Split headline dynamically for two-tier styling
    const headline = displayHeadline || template?.headline || "DIGITAL MARKETING WORKSHOP";
    const words = headline.trim().split(/\s+/);
    let line1 = headline;
    let line2 = "";
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      line1 = words.slice(0, mid).join(" ");
      line2 = words.slice(mid).join(" ");
    } else if (words.length === 2) {
      line1 = words[0];
      line2 = words[1];
    }

    const subtext = options?.subheadline || template?.subheadline || "With Olivia Wilson · Lead Growth Strategist & Acquisition Specialist";
    const quoteText = options?.quote || template?.quote || "✦ AUGUST 10TH, 2024 · 11:00 AM EST · LIVE WEBINAR ✦";
    const stepsList = options?.steps || template?.steps || [
      { step: "01", title: "Growth Funnels & Ad Creative", desc: "High-converting ad hooks, creative testing, and multi-channel acquisition." },
      { step: "02", title: "Organic Content Engine & Viral Loops", desc: "Short-form storytelling, audience retention algorithms & brand equity." },
      { step: "03", title: "Conversion Rate Optimization (CRO)", desc: "Live landing page teardowns, friction elimination & blended ROAS." }
    ];

    const stepColors = [brandPrimary, brandSecondary, brandPrimary];

    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="565" fill="#ffffff" />
        <defs>
          <linearGradient id="mktGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={brandPrimary} />
            <stop offset="100%" stopColor={brandPrimary} stopOpacity="0.82" />
          </linearGradient>
        </defs>

        {/* Dynamic Curved Header Ribbon */}
        <path d="M 0 0 L 400 0 L 400 180 Q 220 220 0 160 Z" fill="url(#mktGrad)" />
        <path d="M 0 150 Q 200 210 400 165 L 400 185 Q 200 230 0 170 Z" fill={brandSecondary} opacity="0.9" />

        {/* Header Badges */}
        {!hideText && (
          <g transform="translate(24, 25)">
            <rect x="0" y="0" width="130" height="20" rx="10" fill="#ffffff" fillOpacity="0.2" />
            <text x="65" y="14" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="1.5">
              GROWTH MASTERCLASS
            </text>
            <text x="0" y="52" fontFamily="Inter, sans-serif" fontSize={line1.length > 18 ? "18" : "22"} fontWeight="900" fill="#ffffff" letterSpacing="-0.5">
              {line1}
            </text>
            {line2 && (
              <text x="0" y={line1.length > 18 ? "74" : "78"} fontFamily="Inter, sans-serif" fontSize={line2.length > 18 ? "18" : "22"} fontWeight="900" fill="#5eead4" letterSpacing="-0.5">
                {line2}
              </text>
            )}
            <text x="0" y={line2 ? (line1.length > 18 ? "94" : "98") : "78"} fontFamily="Inter, sans-serif" fontSize="8" fill="#e9d5ff">
              {subtext.length > 52 ? subtext.slice(0, 52) + "…" : subtext}
            </text>
          </g>
        )}

        {/* Speaker Avatar Card */}
        <g transform="translate(265, 30)">
          <rect x="0" y="0" width="110" height="120" rx="12" fill="#ffffff" stroke={brandPrimary} strokeWidth="2" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.15))" />
          <circle cx="55" cy="45" r="24" fill="#fed7aa" />
          <path d="M 35 35 C 35 15 75 15 75 35 Z" fill={brandPrimary} />
          <path d="M 25 100 C 25 75 42 70 55 70 C 68 70 85 75 85 100 Z" fill={brandSecondary} />
          <rect x="10" y="95" width="90" height="18" rx="5" fill="#f3e8ff" />
          {!hideText && (
            <>
              <text x="55" y="104" fontFamily="Inter, sans-serif" fontSize="6.5" fontWeight="900" fill={brandPrimary} textAnchor="middle">
                OLIVIA WILSON
              </text>
              <text x="55" y="111" fontFamily="Inter, sans-serif" fontSize="5.5" fontWeight="bold" fill={brandSecondary} textAnchor="middle">
                Growth Director
              </text>
            </>
          )}
        </g>

        {/* 3 Core Curriculum Cards */}
        <g transform="translate(24, 225)">
          {!hideText && (
            <text x="0" y="10" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="900" fill="#1e1b4b" letterSpacing="0.8">
              CORE CURRICULUM &amp; KEY TAKEAWAYS
            </text>
          )}

          {stepsList.slice(0, 3).map((st, sIdx) => {
            const yPos = 22 + sIdx * 62;
            const badgeColor = stepColors[sIdx % stepColors.length];
            const stepNum = st.step || `0${sIdx + 1}`;
            return (
              <g key={sIdx} transform={`translate(0, ${yPos})`}>
                <rect x="0" y="0" width="352" height="52" rx="10" fill="#faf5ff" stroke="#e9d5ff" strokeWidth="1" />
                <rect x="12" y="12" width="28" height="28" rx="6" fill={badgeColor} />
                <text x="26" y="30" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="900" fill="#ffffff" textAnchor="middle">{stepNum}</text>
                {!hideText && (
                  <>
                    <text x="50" y="24" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="bold" fill="#1e1b4b">
                      {st.title || `Module ${sIdx + 1}`}
                    </text>
                    <text x="50" y="38" fontFamily="Inter, sans-serif" fontSize="7" fill="#6b7280">
                      {st.desc ? (st.desc.length > 58 ? st.desc.slice(0, 58) + "…" : st.desc) : ""}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </g>

        {/* Schedule & CTA Box */}
        <g transform="translate(24, 455)">
          <rect x="0" y="0" width="352" height="42" rx="21" fill={brandPrimary} />
          {!hideText && (
            <text x="176" y="26" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
              {quoteText.length > 50 ? quoteText.slice(0, 50) + "…" : quoteText}
            </text>
          )}
        </g>

        {/* Footer Link */}
        <g transform="translate(24, 515)">
          {!hideText && (
            <>
              <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#6b7280">
                Register free at <tspan fill={brandPrimary}>{template?.contact || "www.reallygreatsite.com"}</tspan>
              </text>
              <text x="352" y="14" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#9ca3af" textAnchor="end">
                Limited to 500 attendees · Replay included
              </text>
            </>
          )}
        </g>
      </svg>
    );
  }

  // ─── 10. PRIDE ART SHOWCASE (pride-art-showcase) ─────────────────────────────
  if (id === "pride-art-showcase") {
    const brandPrimary = primary && primary !== "#ffffff" ? primary : "#1d4ed8";
    const brandSecondary = secondary && secondary !== "#ffffff" ? secondary : "#f472b6";

    const headline = displayHeadline || template?.headline || "PRIDE ART SHOWCASE";
    const words = headline.trim().split(/\s+/);
    let line1 = headline;
    let line2 = "";
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      line1 = words.slice(0, mid).join(" ");
      line2 = words.slice(mid).join(" ");
    } else if (words.length === 2) {
      line1 = words[0];
      line2 = words[1];
    }

    const subtext = options?.subheadline || template?.subheadline || "An annual exhibition celebrating & uplifting our LGBTQ+ student artists.";
    const quoteText = options?.quote || template?.quote || "ALL MONTH OF JUNE | 10 AM TO 5 PM | ART CENTER";
    const stepsList = options?.steps || template?.steps || [
      { step: "01", title: "Student Pavilion", desc: "Curated multimedia, acrylics and canvas paintings." },
      { step: "02", title: "Sculpture Garden", desc: "Contemporary spatial ceramic and metal works." },
      { step: "03", title: "Live Gallery Talks", desc: "Artist panel discussions every Friday at 2:00 PM." }
    ];
    const icons = ["🎨", "🗿", "🎙️"];

    return (
      <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        {/* Dynamic Base */}
        <rect width="400" height="565" fill={brandPrimary} />

        {/* Abstract Artistic Collage Geometry */}
        <path d="M 40 280 A 100 100 0 0 1 240 280 L 240 380 L 40 380 Z" fill={brandSecondary} fillOpacity="0.85" />
        <circle cx="300" cy="180" r="65" fill="#fef08a" fillOpacity="0.9" />
        <path d="M 0 380 Q 140 330 260 400 Q 340 440 400 370 L 400 565 L 0 565 Z" fill={brandPrimary === "#d97706" ? "#f59e0b" : "#d97706"} fillOpacity="0.9" />
        <polygon points="180,240 340,310 260,370" fill="#34d399" fillOpacity="0.75" />

        {/* Rainbow Pride Stripe Badge */}
        <g transform="translate(32, 28)">
          <rect x="0" y="0" width="5" height="18" fill="#ef4444" />
          <rect x="5" y="0" width="5" height="18" fill="#f97316" />
          <rect x="10" y="0" width="5" height="18" fill="#eab308" />
          <rect x="15" y="0" width="5" height="18" fill="#22c55e" />
          <rect x="20" y="0" width="5" height="18" fill="#3b82f6" />
          <rect x="25" y="0" width="5" height="18" fill="#a855f7" />
        </g>

        {!hideText && (
          <g transform="translate(68, 42)">
            <text x="0" y="0" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="900" fill="#fef08a" letterSpacing="2">
              CALAIS UNIVERSITY PRESENTS
            </text>
          </g>
        )}

        {/* Big Bold Dynamic Headline */}
        {!hideText && (
          <g transform="translate(32, 85)">
            <text x="0" y="32" fontFamily="'Plus Jakarta Sans', Inter, sans-serif" fontSize={line1.length > 14 ? "26" : "34"} fontWeight="900" fill="#ffffff" letterSpacing="-1">
              {line1}
            </text>
            {line2 && (
              <text x="0" y={line1.length > 14 ? "60" : "68"} fontFamily="'Plus Jakarta Sans', Inter, sans-serif" fontSize={line2.length > 14 ? "26" : "34"} fontWeight="900" fill={brandSecondary} letterSpacing="-1">
                {line2}
              </text>
            )}
            <text x="0" y={line2 ? "94" : "68"} fontFamily="Inter, sans-serif" fontSize="8.5" fill="#e0e7ff" opacity="0.9">
              {subtext.length > 58 ? subtext.slice(0, 58) + "…" : subtext}
            </text>
          </g>
        )}

        {/* 3 Exhibition Pavilions */}
        <g transform="translate(32, 225)">
          {stepsList.slice(0, 3).map((st, sIdx) => {
            const yPos = sIdx * 54;
            const icon = icons[sIdx] || "🎨";
            return (
              <g key={sIdx} transform={`translate(0, ${yPos})`}>
                <rect x="0" y="0" width="336" height="46" rx="8" fill="#ffffff" fillOpacity="0.92" />
                <text x="14" y="28" fontSize="14">{icon}</text>
                {!hideText && (
                  <>
                    <text x="40" y="20" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="900" fill="#1e3a8a">
                      {st.title || `Pavilion ${sIdx + 1}`}
                    </text>
                    <text x="40" y="34" fontFamily="Inter, sans-serif" fontSize="7" fill="#475569">
                      {st.desc ? (st.desc.length > 56 ? st.desc.slice(0, 56) + "…" : st.desc) : ""}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </g>

        {/* Date & Location Pill */}
        <g transform="translate(32, 420)">
          <rect x="0" y="0" width="336" height="38" rx="8" fill="#1e3a8a" stroke={brandSecondary} strokeWidth="1" />
          {!hideText && (
            <text x="168" y="24" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="bold" fill="#ffffff" textAnchor="middle" letterSpacing="1">
              {quoteText.length > 48 ? quoteText.slice(0, 48) + "…" : quoteText}
            </text>
          )}
        </g>

        {/* Footer */}
        <g transform="translate(32, 495)">
          {!hideText && (
            <>
              <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="bold" fill="#ffffff">
                Calais University Art Center · Admission is Free &amp; Open to All
              </text>
              <text x="0" y="28" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#fef08a">
                Hotline &amp; Guided Tours: {template?.contact || "123-456-7890"} · calais.edu/pride
              </text>
            </>
          )}
        </g>
      </svg>
    );
  }

  // ─── DEFAULT DYNAMIC FALLBACK ──────────────────────────────────────────────
  return (
    <svg id="active-canva-flyer-svg" viewBox="0 0 400 565" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="565" fill="#ffffff" />
      {!hideText && (
        <g transform="translate(24, 20)">
          <text x="0" y="14" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="900" fill={secondary} letterSpacing="1">
            {template?.shortTitle ? template.shortTitle.toUpperCase() : "VECTOR PRO"}
          </text>
        </g>
      )}
      <path d="M 0 50 Q 200 40 400 30 L 400 260 L 260 270 L 0 240 Z" fill={primary} />
      {!hideText && (
        <g transform="translate(24, 85)">
          <text x="0" y="24" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="900" fill={secondary}>
            {(displayHeadline || template?.headline || "MODERN DESIGN").split(" ").slice(0, 2).join(" ")}
          </text>
          <text x="0" y="52" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="900" fill={secondary}>
            {(displayHeadline || template?.headline || "MODERN DESIGN").split(" ").slice(2).join(" ") || "EXCELLENCE"}
          </text>
        </g>
      )}
      <rect x="24" y="280" width="352" height="52" rx="8" fill={primary} fillOpacity="0.15" stroke={primary} strokeWidth="1" strokeDasharray="4 2" />
      {!hideText && (
        <text x="38" y="310" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="800" fill={secondary}>
          {template?.quote || "QUALITY GUARANTEED"}
        </text>
      )}
      <g transform="translate(0, 460)">
        <rect width="400" height="105" fill={secondary} />
        {!hideText && (
          <>
            <text x="24" y="48" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="900" fill="#ffffff">
              {template?.contact || "1800 123 4567"}
            </text>
            <text x="200" y="44" fontFamily="Inter, sans-serif" fontSize="7.5" fill="#94a3b8">
              {(template?.companyText || "Creative Vector Design").slice(0, 50)}...
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

export function renderEnginePosterMiniThumbnail(template) {
  const primary = template?.colorScheme?.primary || "#0284c7";
  const secondary = template?.colorScheme?.secondary || "#0f172a";
  const bg = template?.colorScheme?.bg || "#ffffff";
  const brand = (template?.shortTitle || "BRAND").toUpperCase();
  const headline = template?.headline || "PROMOTION";
  const layout = template?.layoutStyle || "asymmetric-card-grid";

  if (layout === "split-diagonal-hero") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill={bg} />
        <polygon points="0,0 140,0 140,80 0,60" fill={primary} />
        <rect x="70" y="12" width="62" height="60" rx="6" fill="#ffffff" fillOpacity="0.25" stroke="#ffffff" strokeWidth="1" />
        <text x="8" y="18" fontSize="5.5" fontWeight="900" fill="#ffffff">{brand.slice(0, 12)}</text>
        <text x="8" y="30" fontSize="8" fontWeight="900" fill="#ffffff">{headline.slice(0, 10)}</text>
        <text x="8" y="40" fontSize="8" fontWeight="900" fill="#ffffff">{headline.slice(10, 20)}</text>
        <rect x="8" y="47" width="50" height="9" rx="2" fill={secondary} />
        <text x="12" y="53.5" fontSize="4.5" fontWeight="bold" fill="#ffffff">★ SPECIAL</text>
        <rect x="8" y="95" width="38" height="35" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.75" />
        <rect x="51" y="95" width="38" height="35" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.75" />
        <rect x="94" y="95" width="38" height="35" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.75" />
        <rect x="8" y="142" width="65" height="14" rx="7" fill={primary} />
        <text x="40.5" y="151.5" fontSize="5" fontWeight="900" fill="#ffffff" textAnchor="middle">CLAIM OFFER</text>
        <circle cx="115" cy="149" r="10" fill={secondary} />
        <text x="115" y="152" fontSize="5" fontWeight="900" fill="#ffffff" textAnchor="middle">VIP</text>
        <rect y="172" width="140" height="18" fill={secondary} />
        <text x="70" y="183.5" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">📍 WWW.BRAND.COM</text>
      </svg>
    );
  }

  if (layout === "luxury-framed-editorial") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill={bg} />
        <rect x="6" y="6" width="128" height="178" fill="none" stroke={primary} strokeWidth="1" />
        <rect x="8" y="8" width="124" height="174" fill="none" stroke={primary} strokeWidth="0.5" />
        <text x="70" y="18" fontSize="4" fontWeight="800" fill={primary} textAnchor="middle" letterSpacing="1">EST. 2026 · {brand.slice(0, 14)}</text>
        <text x="70" y="32" fontSize="7" fontWeight="bold" fill={primary} textAnchor="middle">{headline.slice(0, 16)}</text>
        <rect x="30" y="44" width="80" height="60" rx="3" fill="#18181b" stroke={primary} strokeWidth="1" />
        <circle cx="28" cy="100" r="10" fill={primary} />
        <text x="28" y="103" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">GOLD</text>
        <text x="70" y="122" fontSize="4.5" fontStyle="italic" fill="#64748b" textAnchor="middle">"Timeless Elegance &amp; Craft"</text>
        <text x="70" y="136" fontSize="4" fontWeight="bold" fill={primary} textAnchor="middle">✦ FEATURE ONE   ✦ FEATURE TWO</text>
        <rect x="35" y="148" width="70" height="14" rx="2" fill={primary} />
        <text x="70" y="157" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">RESERVE VIP</text>
        <text x="70" y="176" fontSize="3.8" fontWeight="600" fill={primary} textAnchor="middle">WWW.BRAND.COM</text>
      </svg>
    );
  }

  // General Engine Card Thumbnail
  return (
    <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
      <rect width="140" height="190" fill={bg} />
      <text x="10" y="18" fontSize="6" fontWeight="900" fill={primary}>{brand.slice(0, 12)}</text>
      <text x="10" y="28" fontSize="7.5" fontWeight="900" fill="#0f172a">{headline.slice(0, 14)}</text>
      <rect x="80" y="12" width="50" height="52" rx="4" fill="#e2e8f0" stroke={primary} strokeWidth="1" />
      <line x1="10" y1="72" x2="130" y2="72" stroke={primary} strokeWidth="1" />
      <rect x="10" y="80" width="120" height="18" rx="3" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.5" />
      <rect x="10" y="102" width="120" height="18" rx="3" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.5" />
      <rect x="10" y="124" width="120" height="18" rx="3" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.5" />
      <rect x="10" y="148" width="65" height="13" rx="3" fill={primary} />
      <text x="42.5" y="156.5" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">BOOK NOW</text>
      <rect y="172" width="140" height="18" fill={secondary} />
      <text x="70" y="183.5" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">📍 CONTACT &amp; LOCATION</text>
    </svg>
  );
}

// ─── AUTHENTIC MINI-THUMBNAIL RENDERER FOR CAROUSEL CARDS ───────────────────
// Renders an authentic miniature version of each template's distinct visual layout
export function renderTemplateMiniThumbnail(template) {
  const id = template.id;

  if (template?.isEnginePoster || template?.id?.startsWith("engine-") || template?.layoutStyle) {
    return renderEnginePosterMiniThumbnail(template);
  }

  if (id === "azalea-fitness") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#ffffff" />
        <text x="10" y="22" fontFamily="sans-serif" fontSize="11" fontWeight="900" fill="#000000">20% OFF</text>
        <text x="130" y="20" fontFamily="sans-serif" fontSize="8" fontWeight="900" fill="#000000" textAnchor="end">AZALEA</text>
        <text x="130" y="30" fontFamily="sans-serif" fontSize="8" fontWeight="900" fill="#000000" textAnchor="end">FITNESS</text>
        
        {/* Orange Splash & Black Triangle */}
        <circle cx="70" cy="95" r="38" fill="#ea580c" opacity="0.8" />
        <circle cx="70" cy="95" r="30" fill="#f97316" />
        <polygon points="25,65 115,65 70,135" fill="none" stroke="#000000" strokeWidth="2.5" />
        {/* Athlete Silhouette */}
        <circle cx="78" cy="85" r="5" fill="#0f172a" />
        <path d="M 52 102 C 60 85 85 85 92 102 Z" fill="#0f172a" />
        <path d="M 55 105 C 50 80 88 70 82 85" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" fill="none" />

        <text x="10" y="165" fontFamily="sans-serif" fontSize="11" fontWeight="900" fill="#000000">NOW OPEN</text>
        <text x="130" y="172" fontFamily="sans-serif" fontSize="5.5" fill="#475569" textAnchor="end">Grove Court, Hawaii</text>
      </svg>
    );
  }

  if (id === "climate-wildlife") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#7dd3fc" />
        <path d="M -10 25 Q 15 15 35 25 Q 55 12 75 25 L 75 35 L -10 35 Z" fill="#ffffff" opacity="0.7" />
        <path d="M 85 15 Q 110 5 130 15 Q 145 8 155 18 L 155 30 L 85 30 Z" fill="#ffffff" opacity="0.7" />

        <text x="10" y="32" fontFamily="sans-serif" fontSize="13" fontWeight="900" fill="#ffffff" stroke="#0284c7" strokeWidth="1">CLIMATE</text>
        <text x="10" y="47" fontFamily="sans-serif" fontSize="13" fontWeight="900" fill="#ffffff" stroke="#0284c7" strokeWidth="1">CHANGE</text>
        
        {/* Wildlife stamp */}
        <circle cx="115" cy="35" r="14" fill="#0f4a47" stroke="#34d399" strokeWidth="1" />
        <text x="115" y="34" fontSize="5" fontWeight="bold" fill="#ffffff" textAnchor="middle">AND</text>
        <text x="115" y="40" fontSize="4" fontWeight="bold" fill="#6ee7b7" textAnchor="middle">WILDLIFE</text>

        {/* 2 Mini Cards */}
        <rect x="8" y="58" width="56" height="65" rx="6" fill="#ffffff" fillOpacity="0.9" />
        <text x="12" y="70" fontSize="5.5" fontWeight="bold" fill="#0284c7">HABITAT</text>
        <text x="12" y="77" fontSize="5.5" fontWeight="bold" fill="#0284c7">LOSS</text>
        <path d="M 8 112 Q 35 102 64 115 L 64 123 L 8 123 Z" fill="#84cc16" />

        <rect x="70" y="58" width="62" height="65" rx="6" fill="#ffffff" fillOpacity="0.9" />
        <text x="74" y="69" fontSize="4.5" fontWeight="bold" fill="#0284c7">THREATENED</text>
        <text x="74" y="75" fontSize="4.5" fontWeight="bold" fill="#0284c7">SPECIES</text>
        <path d="M 70 108 Q 100 95 132 110 L 132 123 L 70 123 Z" fill="#22c55e" />
        <circle cx="112" cy="106" r="4" fill="#ffffff" />

        {/* Rolling green hills at bottom */}
        <path d="M 0 145 Q 70 130 140 145 L 140 190 L 0 190 Z" fill="#4ade80" />
        <path d="M 40 155 Q 100 140 140 160 L 140 190 L 40 190 Z" fill="#22c55e" />
        {/* Cat mascot */}
        <circle cx="85" cy="155" r="7" fill="#fb923c" />
        <circle cx="85" cy="165" r="9" fill="#fb923c" />
        <polygon points="79,150 82,143 85,149" fill="#ea580c" />
        <polygon points="87,149 90,143 93,150" fill="#ea580c" />
      </svg>
    );
  }

  if (id === "we-are-hiring") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#ffffff" />
        <polygon points="70,0 140,0 140,80 95,55" fill="#0f172a" />
        <path d="M 140 55 L 140 190 L 0 190 L 0 180 Q 60 185 85 155 L 140 125 Z" fill="#0f172a" />

        <rect x="0" y="8" width="45" height="10" rx="4" fill="#0f172a" />
        <text x="22" y="15" fontSize="4" fontWeight="bold" fill="#ffffff" textAnchor="middle">Liceria &amp; Co.</text>

        <text x="10" y="42" fontFamily="sans-serif" fontSize="15" fontWeight="900" fill="#0f172a">WE ARE</text>
        <text x="10" y="58" fontFamily="sans-serif" fontSize="15" fontWeight="900" fill="#0f172a">HIRING</text>

        <rect x="10" y="70" width="42" height="9" rx="4.5" fill="#0f172a" />
        <text x="31" y="76" fontSize="4" fontWeight="bold" fill="#ffffff" textAnchor="middle">OPEN POSITION</text>

        {/* Checkmark List */}
        <circle cx="14" cy="90" r="3" fill="#0f172a" />
        <text x="20" y="92" fontSize="4.5" fontWeight="bold" fill="#0f172a">Web Developer</text>
        <circle cx="14" cy="102" r="3" fill="#0f172a" />
        <text x="20" y="104" fontSize="4.5" fontWeight="bold" fill="#0f172a">Sales Marketing</text>
        <circle cx="14" cy="114" r="3" fill="#0f172a" />
        <text x="20" y="116" fontSize="4.5" fontWeight="bold" fill="#0f172a">Graphic Designer</text>

        {/* Circular photo frame */}
        <circle cx="102" cy="118" r="32" fill="#e2e8f0" stroke="#0f172a" strokeWidth="4" />
        <circle cx="92" cy="112" r="10" fill="#334155" />
        <circle cx="112" cy="112" r="10" fill="#64748b" />

        {/* Apply Now button */}
        <rect x="10" y="140" width="40" height="9" rx="4.5" fill="#0f172a" />
        <text x="30" y="146" fontSize="4" fontWeight="bold" fill="#ffffff" textAnchor="middle">APPLY NOW</text>
      </svg>
    );
  }

  if (id === "retro-window-poster") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#5eead4" />
        {/* Window 1 */}
        <rect x="30" y="8" width="95" height="24" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
        <rect x="30" y="8" width="95" height="6" fill="#93c5fd" />
        <text x="77" y="23" fontSize="5" fontWeight="bold" fill="#1e293b" textAnchor="middle">Exemplify</text>

        {/* Window 2 */}
        <rect x="8" y="38" width="85" height="20" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
        <rect x="8" y="38" width="85" height="5" fill="#f1f5f9" />
        <text x="50" y="51" fontSize="5" fontWeight="bold" fill="#1e293b" textAnchor="middle">Show</text>

        {/* Main Pink Window */}
        <rect x="22" y="65" width="96" height="55" rx="4" fill="#fdf2f8" stroke="#1e293b" strokeWidth="1.2" />
        <rect x="22" y="65" width="96" height="8" fill="#f472b6" />
        <text x="70" y="88" fontSize="7" fontWeight="900" fill="#1e293b" textAnchor="middle">Your Wonder</text>
        <text x="70" y="98" fontSize="7" fontWeight="900" fill="#1e293b" textAnchor="middle">Poster Topic</text>

        {/* Arrow */}
        <path d="M 115 95 C 130 90 130 115 110 110" stroke="#0284c7" strokeWidth="2" fill="none" />

        {/* Bottom Windows */}
        <rect x="8" y="128" width="45" height="42" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
        <rect x="8" y="128" width="45" height="6" fill="#93c5fd" />
        <text x="30" y="145" fontSize="5" fontWeight="bold" fill="#1e293b" textAnchor="middle">Define</text>

        <rect x="60" y="136" width="48" height="35" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
        <rect x="60" y="136" width="48" height="6" fill="#bef264" />
        <text x="84" y="152" fontSize="5" fontWeight="bold" fill="#1e293b" textAnchor="middle">Quote</text>

        {/* Isometric Cube */}
        <g transform="translate(112, 145)">
          <polygon points="10,2 18,6 10,10 2,6" fill="#f472b6" stroke="#1e293b" strokeWidth="0.8" />
          <polygon points="2,6 10,10 10,18 2,14" fill="#60a5fa" stroke="#1e293b" strokeWidth="0.8" />
          <polygon points="10,10 18,6 18,14 10,18" fill="#fde047" stroke="#1e293b" strokeWidth="0.8" />
        </g>
      </svg>
    );
  }

  if (id === "lumina-roastery") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#2c1810" />
        <rect x="5" y="5" width="130" height="180" rx="4" fill="#1f110b" stroke="#543310" strokeWidth="1" strokeDasharray="3 2" />
        
        <circle cx="70" cy="24" r="11" fill="#543310" />
        <text x="70" y="27" fontSize="9" textAnchor="middle">☕</text>
        <text x="70" y="44" fontFamily="serif" fontSize="7" fontWeight="bold" fill="#fef3c7" textAnchor="middle">LUMINA CAFE</text>
        <text x="70" y="52" fontSize="4" fontWeight="bold" fill="#f59e0b" textAnchor="middle">SPECIALTY COFFEE &amp; BAKERY</text>

        <line x1="15" y1="58" x2="125" y2="58" stroke="#f59e0b" strokeWidth="0.5" />

        <text x="14" y="70" fontSize="5" fontWeight="bold" fill="#f59e0b">✦ BREWS</text>
        <text x="14" y="80" fontSize="4" fill="#ffffff">Geisha Pour Over ........... $5.75</text>
        <text x="14" y="89" fontSize="4" fill="#ffffff">Honey Oat Cortado ........ $4.75</text>
        <text x="14" y="98" fontSize="4" fill="#ffffff">Cold Brew Reserve ....... $5.50</text>

        <text x="14" y="115" fontSize="5" fontWeight="bold" fill="#f59e0b">✦ PASTRIES</text>
        <text x="14" y="125" fontSize="4" fill="#ffffff">Rose Croissant .............. $4.75</text>
        <text x="14" y="134" fontSize="4" fill="#ffffff">Cardamom Bun ............. $4.50</text>
        <text x="14" y="143" fontSize="4" fill="#ffffff">Levain Sourdough ......... $8.50</text>

        <rect x="14" y="156" width="112" height="24" rx="3" fill="#3a1e12" stroke="#543310" strokeWidth="0.5" />
        <text x="70" y="166" fontSize="4" fontWeight="bold" fill="#f59e0b" textAnchor="middle">OPEN DAILY: 6:30 AM – 7:30 PM</text>
        <text x="70" y="174" fontSize="3.5" fill="#fef3c7" textAnchor="middle">Counter Pickup: 1800 586 4621</text>
      </svg>
    );
  }

  if (id === "business-conference-2024") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#1e293b" />
        <polygon points="0,0 140,0 140,70 0,90" fill="#ffffff" />
        <polygon points="0,90 140,70 140,84 0,104" fill="#0284c7" />

        <text x="10" y="14" fontSize="5" fontWeight="900" fill="#0284c7">BORCELLE</text>
        <text x="10" y="32" fontSize="13" fontWeight="900" fill="#0f172a">2024</text>
        <text x="10" y="44" fontSize="11" fontWeight="900" fill="#1e293b">BUSINESS</text>
        <text x="10" y="55" fontFamily="serif" fontStyle="italic" fontSize="10" fontWeight="bold" fill="#0284c7">Conference</text>

        <text x="130" y="18" fontSize="6" fontWeight="900" fill="#38bdf8" textAnchor="end">25 MAY</text>
        <text x="130" y="26" fontSize="4" fontWeight="bold" fill="#94a3b8" textAnchor="end">THURSDAY</text>

        {/* 3 Speaker Circles */}
        <circle cx="28" cy="132" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        <circle cx="28" cy="128" r="5" fill="#fed7aa" />
        <text x="28" y="152" fontSize="3.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">AARON LOEB</text>

        <circle cx="70" cy="132" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        <circle cx="70" cy="128" r="5" fill="#fed7aa" />
        <text x="70" y="152" fontSize="3.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">AVERY DAVIS</text>

        <circle cx="112" cy="132" r="13" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        <circle cx="112" cy="128" r="5" fill="#fed7aa" />
        <text x="112" y="152" fontSize="3.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">DREW FEIG</text>

        <rect x="8" y="166" width="124" height="16" rx="3" fill="#0f172a" />
        <text x="70" y="176" fontSize="4" fontWeight="bold" fill="#ffffff" textAnchor="middle">📞 +123-456-7890 · 123 Anywhere St.</text>
      </svg>
    );
  }

  if (id === "auracare-medical") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#f0fdfa" />
        <rect width="140" height="18" fill="#042f2e" />
        <text x="8" y="12" fontSize="5" fontWeight="900" fill="#5eead4">AURACARE</text>
        <rect x="90" y="4" width="42" height="10" rx="5" fill="#0f766e" />
        <text x="111" y="11" fontSize="3.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">24/7 EMERGENCY</text>

        <rect x="8" y="24" width="124" height="50" rx="6" fill="#0f766e" />
        <text x="16" y="40" fontSize="7" fontWeight="900" fill="#ffffff">PRECISION</text>
        <text x="16" y="50" fontSize="7" fontWeight="900" fill="#5eead4">HEALTHCARE</text>
        <rect x="76" y="28" width="50" height="42" rx="4" fill="#ffffff" />
        <circle cx="101" cy="42" r="8" fill="#fed7aa" />

        <rect x="8" y="82" width="38" height="28" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="0.5" />
        <text x="27" y="98" fontSize="4" fontWeight="bold" fill="#042f2e" textAnchor="middle">Cardiology</text>
        <rect x="51" y="82" width="38" height="28" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="0.5" />
        <text x="70" y="98" fontSize="4" fontWeight="bold" fill="#042f2e" textAnchor="middle">Neurology</text>
        <rect x="94" y="82" width="38" height="28" rx="4" fill="#ffffff" stroke="#99f6e4" strokeWidth="0.5" />
        <text x="113" y="98" fontSize="4" fontWeight="bold" fill="#042f2e" textAnchor="middle">Pediatrics</text>

        <rect x="8" y="120" width="124" height="32" rx="5" fill="#042f2e" />
        <text x="16" y="132" fontSize="4" fontWeight="bold" fill="#5eead4">CALL HOSPITAL HOTLINE</text>
        <text x="16" y="144" fontSize="8" fontWeight="900" fill="#ffffff">1800 999 4325</text>

        <rect y="162" width="140" height="28" fill="#0f766e" />
        <text x="70" y="176" fontSize="4" fontWeight="bold" fill="#ffffff" textAnchor="middle">AuraCare Medical Institute · Worldwide</text>
      </svg>
    );
  }

  if (id === "grand-azure-hotel" || id === "grand-azure-resort") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#0f172a" />
        <path d="M 0 25 Q 40 10 80 25 Q 115 40 140 15 L 140 55 L 0 55 Z" fill="#0284c7" opacity="0.3" />
        <text x="10" y="14" fontSize="4.5" fontWeight="900" fill="#38bdf8">THE GRAND AZURE</text>
        <text x="10" y="26" fontSize="7.5" fontWeight="900" fill="#ffffff">EXPERIENCE AZURE</text>

        <rect x="8" y="55" width="124" height="24" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.4" />
        <text x="16" y="68" fontSize="7">🌊</text>
        <text x="28" y="69" fontSize="4.5" fontWeight="bold" fill="#ffffff">Oceanfront Suites</text>

        <rect x="8" y="85" width="124" height="24" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.4" />
        <text x="16" y="98" fontSize="7">🌿</text>
        <text x="28" y="99" fontSize="4.5" fontWeight="bold" fill="#ffffff">Wellness Spa</text>

        <rect x="8" y="115" width="124" height="24" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.4" />
        <text x="16" y="128" fontSize="7">🍽️</text>
        <text x="28" y="129" fontSize="4.5" fontWeight="bold" fill="#ffffff">Michelin Dining</text>

        <rect x="8" y="152" width="124" height="22" rx="3" fill="#0369a1" />
        <text x="70" y="165" fontSize="4" fontWeight="bold" fill="#ffffff" textAnchor="middle">VIP Reservations: 1800 298 7321</text>
      </svg>
    );
  }

  if (id === "digital-marketing-workshop") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#ffffff" />
        <path d="M 0 0 L 140 0 L 140 60 Q 75 75 0 55 Z" fill="#9333ea" />
        <path d="M 0 50 Q 70 70 140 55 L 140 62 Q 70 76 0 57 Z" fill="#0d9488" />
        <text x="8" y="14" fontSize="4.5" fontWeight="900" fill="#ffffff">MASTERCLASS</text>
        <text x="8" y="26" fontSize="6.5" fontWeight="900" fill="#ffffff">DIGITAL MARKETING</text>
        <text x="8" y="34" fontSize="6.5" fontWeight="900" fill="#5eead4">WORKSHOP 2024</text>
        <rect x="90" y="10" width="40" height="42" rx="4" fill="#ffffff" stroke="#c084fc" strokeWidth="0.5" />
        <circle cx="110" cy="25" r="9" fill="#fed7aa" />
        <rect x="94" y="42" width="32" height="7" rx="2" fill="#f3e8ff" />
        <text x="110" y="47" fontSize="2.8" fontWeight="bold" fill="#7e22ce" textAnchor="middle">Olivia Wilson</text>

        <rect x="8" y="80" width="124" height="18" rx="3" fill="#faf5ff" stroke="#e9d5ff" strokeWidth="0.5" />
        <rect x="12" y="84" width="10" height="10" rx="2" fill="#9333ea" />
        <text x="17" y="91" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">01</text>
        <text x="26" y="91" fontSize="4.5" fontWeight="bold" fill="#1e1b4b">Growth Funnels &amp; Ads</text>

        <rect x="8" y="104" width="124" height="18" rx="3" fill="#faf5ff" stroke="#e9d5ff" strokeWidth="0.5" />
        <rect x="12" y="108" width="10" height="10" rx="2" fill="#0d9488" />
        <text x="17" y="115" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">02</text>
        <text x="26" y="115" fontSize="4.5" fontWeight="bold" fill="#1e1b4b">Content Engine &amp; Viral</text>

        <rect x="8" y="128" width="124" height="18" rx="3" fill="#faf5ff" stroke="#e9d5ff" strokeWidth="0.5" />
        <rect x="12" y="132" width="10" height="10" rx="2" fill="#7e22ce" />
        <text x="17" y="139" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">03</text>
        <text x="26" y="139" fontSize="4.5" fontWeight="bold" fill="#1e1b4b">Conversion Optimization</text>

        <rect x="8" y="156" width="124" height="16" rx="8" fill="#7e22ce" />
        <text x="70" y="167" fontSize="3.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">AUGUST 10TH, 2024 · LIVE</text>
      </svg>
    );
  }

  if (id === "pride-art-showcase") {
    return (
      <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
        <rect width="140" height="190" fill="#1d4ed8" />
        <path d="M 15 95 A 35 35 0 0 1 85 95 L 85 130 L 15 130 Z" fill="#f472b6" fillOpacity="0.85" />
        <circle cx="105" cy="65" r="22" fill="#fef08a" fillOpacity="0.9" />
        <path d="M 0 130 Q 50 110 90 135 Q 120 150 140 125 L 140 190 L 0 190 Z" fill="#d97706" />

        <text x="10" y="14" fontSize="4.2" fontWeight="900" fill="#fef08a">CALAIS UNIVERSITY</text>
        <text x="10" y="27" fontSize="8" fontWeight="900" fill="#ffffff">PRIDE ART</text>
        <text x="10" y="38" fontSize="8" fontWeight="900" fill="#f472b6">SHOWCASE</text>

        <rect x="10" y="78" width="120" height="16" rx="3" fill="#ffffff" fillOpacity="0.92" />
        <text x="15" y="89" fontSize="6">🎨</text>
        <text x="24" y="89" fontSize="4.2" fontWeight="bold" fill="#1e3a8a">Student Pavilion</text>

        <rect x="10" y="98" width="120" height="16" rx="3" fill="#ffffff" fillOpacity="0.92" />
        <text x="15" y="109" fontSize="6">🗿</text>
        <text x="24" y="109" fontSize="4.2" fontWeight="bold" fill="#1e3a8a">Sculpture Garden</text>

        <rect x="10" y="118" width="120" height="16" rx="3" fill="#ffffff" fillOpacity="0.92" />
        <text x="15" y="129" fontSize="6">🎙️</text>
        <text x="24" y="129" fontSize="4.2" fontWeight="bold" fill="#1e3a8a">Live Gallery Talks</text>

        <rect x="10" y="148" width="120" height="14" rx="3" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="0.5" />
        <text x="70" y="157" fontSize="3.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">ALL MONTH OF JUNE · ART CENTER</text>
      </svg>
    );
  }

  // Fallback miniature
  return (
    <svg viewBox="0 0 140 190" className="w-full h-full pointer-events-none select-none">
      <rect width="140" height="190" fill={template.colorScheme?.bg || "#ffffff"} />
      <path d="M 0 20 Q 70 15 140 10 L 140 90 L 0 80 Z" fill={template.colorScheme?.primary || "#2563eb"} />
      <text x="10" y="45" fontSize="7" fontWeight="bold" fill="#ffffff">{template.shortTitle}</text>
      <rect x="10" y="105" width="120" height="25" rx="3" fill={template.colorScheme?.primary || "#2563eb"} fillOpacity="0.15" />
      <rect y="160" width="140" height="30" fill={template.colorScheme?.secondary || "#0f172a"} />
      <text x="70" y="178" fontSize="4.5" fontWeight="bold" fill="#ffffff" textAnchor="middle">{template.contact || "Vector Layout"}</text>
    </svg>
  );
}
