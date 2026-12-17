import React from 'react';
import { GeometryDiagramType } from '../types';

interface GeometryDiagramProps {
  type: GeometryDiagramType;
  isCoastal?: boolean;
  revealed?: boolean;
}

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({
  type,
  isCoastal = false,
  revealed = false,
}) => {
  const stroke = isCoastal ? '#1E293B' : '#2D2319';
  const accent = isCoastal ? '#3B6D8C' : '#709752';
  const highlight = isCoastal ? '#0284C7' : '#D97706';
  const fillSoft = isCoastal ? 'rgba(59, 109, 140, 0.12)' : 'rgba(112, 151, 82, 0.14)';
  const fillAlt = isCoastal ? 'rgba(2, 132, 199, 0.18)' : 'rgba(217, 119, 6, 0.18)';

  const renderShape = () => {
    switch (type) {
      case 'persegi':
        return (
          <g>
            <rect
              x="55"
              y="22"
              width="70"
              height="70"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
            />
            {revealed && (
              <line
                x1="55"
                y1="92"
                x2="125"
                y2="22"
                stroke={highlight}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}
            <rect x="55" y="82" width="10" height="10" fill="none" stroke={stroke} strokeWidth="1.5" />
            <text x="90" y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
            <text x="134" y="61" textAnchor="start" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
            {revealed && (
              <text x="94" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
                d
              </text>
            )}
          </g>
        );

      case 'persegi-panjang':
        return (
          <g>
            <rect
              x="35"
              y="28"
              width="110"
              height="58"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
            />
            {revealed && (
              <line
                x1="35"
                y1="86"
                x2="145"
                y2="28"
                stroke={highlight}
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}
            <rect x="35" y="76" width="10" height="10" fill="none" stroke={stroke} strokeWidth="1.5" />
            <text x="90" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              p
            </text>
            <text x="153" y="60" textAnchor="start" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              l
            </text>
          </g>
        );

      case 'segitiga':
        return (
          <g>
            <polygon
              points="35,92 145,92 102,24"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line
              x1="102"
              y1="24"
              x2="102"
              y2="92"
              stroke={highlight}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <rect x="102" y="83" width="9" height="9" fill="none" stroke={highlight} strokeWidth="1.5" />
            <text x="90" y="107" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              a
            </text>
            <text x="110" y="64" textAnchor="start" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
          </g>
        );

      case 'segitiga-sama-sisi':
        return (
          <g>
            <polygon
              points="46,92 134,92 90,18"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="65" y1="53" x2="72" y2="57" stroke={accent} strokeWidth="2" />
            <line x1="115" y1="53" x2="108" y2="57" stroke={accent} strokeWidth="2" />
            <line x1="90" y1="88" x2="90" y2="96" stroke={accent} strokeWidth="2" />
            <text x="90" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
            <text x="58" y="54" textAnchor="end" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
            <text x="122" y="54" textAnchor="start" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
          </g>
        );

      case 'jajar-genjang':
        return (
          <g>
            <polygon
              points="32,90 124,90 148,26 56,26"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line
              x1="56"
              y1="26"
              x2="56"
              y2="90"
              stroke={highlight}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <rect x="56" y="81" width="9" height="9" fill="none" stroke={highlight} strokeWidth="1.5" />
            <text x="82" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              a
            </text>
            <text x="63" y="62" textAnchor="start" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
            <text x="142" y="62" textAnchor="start" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              b
            </text>
          </g>
        );

      case 'belah-ketupat':
        return (
          <g>
            <polygon
              points="90,18 142,58 90,98 38,58"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="90" y1="18" x2="90" y2="98" stroke={highlight} strokeWidth="1.8" strokeDasharray="4 3" />
            <line x1="38" y1="58" x2="142" y2="58" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="97" y="42" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              d₁
            </text>
            <text x="115" y="53" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
              d₂
            </text>
            <text x="122" y="34" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
          </g>
        );

      case 'layang-layang':
        return (
          <g>
            <polygon
              points="90,14 134,44 90,104 46,44"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="90" y1="14" x2="90" y2="104" stroke={highlight} strokeWidth="1.8" strokeDasharray="4 3" />
            <line x1="46" y1="44" x2="134" y2="44" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="96" y="76" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              d₁
            </text>
            <text x="112" y="39" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
              d₂
            </text>
            <text x="58" y="28" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              a
            </text>
            <text x="56" y="82" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              b
            </text>
          </g>
        );

      case 'trapesium':
        return (
          <g>
            <polygon
              points="58,28 122,28 148,90 32,90"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="58" y1="28" x2="58" y2="90" stroke={highlight} strokeWidth="2" strokeDasharray="4 3" />
            <rect x="58" y="81" width="9" height="9" fill="none" stroke={highlight} strokeWidth="1.5" />
            <text x="90" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              a
            </text>
            <text x="90" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              b
            </text>
            <text x="64" y="64" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
          </g>
        );

      case 'lingkaran':
        return (
          <g>
            <circle
              cx="90"
              cy="58"
              r="38"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
            />
            <circle cx="90" cy="58" r="2.8" fill={stroke} />
            <line x1="90" y1="58" x2="128" y2="58" stroke={highlight} strokeWidth="2.2" />
            <text x="110" y="52" textAnchor="middle" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              r
            </text>
          </g>
        );

      case 'juring-busur':
        return (
          <g>
            <circle
              cx="90"
              cy="58"
              r="38"
              fill="none"
              stroke={stroke}
              strokeWidth="1.8"
              strokeDasharray="4 3"
              opacity="0.45"
            />
            <path
              d="M90,58 L128,58 A38,38 0 0,0 109,25 Z"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M128,58 A38,38 0 0,0 109,25"
              fill="none"
              stroke={highlight}
              strokeWidth="3.5"
            />
            <text x="103" y="53" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              α°
            </text>
            <text x="112" y="72" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              r
            </text>
          </g>
        );

      case 'kubus':
        return (
          <g>
            <rect x="48" y="38" width="54" height="54" fill={fillSoft} stroke={stroke} strokeWidth="2.3" />
            <polygon
              points="48,38 72,20 126,20 102,38"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <polygon
              points="102,38 126,20 126,74 102,92"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <line x1="48" y1="92" x2="72" y2="74" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.5" />
            <line x1="72" y1="20" x2="72" y2="74" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.5" />
            <line x1="72" y1="74" x2="126" y2="74" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.5" />
            {revealed && (
              <line x1="48" y1="92" x2="126" y2="20" stroke={highlight} strokeWidth="2" strokeDasharray="4 2" />
            )}
            <text x="75" y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
            <text x="133" y="52" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              s
            </text>
          </g>
        );

      case 'balok':
        return (
          <g>
            <rect x="34" y="42" width="76" height="46" fill={fillSoft} stroke={stroke} strokeWidth="2.3" />
            <polygon
              points="34,42 62,22 138,22 110,42"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <polygon
              points="110,42 138,22 138,68 110,88"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <text x="72" y="103" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              p
            </text>
            <text x="128" y="83" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              l
            </text>
            <text x="145" y="48" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
          </g>
        );

      case 'prisma':
        return (
          <g>
            <polygon
              points="46,88 106,88 76,66"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <polygon
              points="46,38 106,38 76,16"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <line x1="46" y1="38" x2="46" y2="88" stroke={stroke} strokeWidth="2.3" />
            <line x1="106" y1="38" x2="106" y2="88" stroke={stroke} strokeWidth="2.3" />
            <line x1="46" y1="88" x2="106" y2="88" stroke={stroke} strokeWidth="2.3" />
            <line x1="76" y1="16" x2="76" y2="66" stroke={stroke} strokeWidth="1.6" strokeDasharray="3 3" opacity="0.6" />
            <text x="115" y="66" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
            <text x="76" y="103" textAnchor="middle" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              L_alas
            </text>
          </g>
        );

      case 'tabung':
        return (
          <g>
            <path
              d="M52,32 L52,84 A38,11 0 0,0 128,84 L128,32"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.3"
            />
            <ellipse cx="90" cy="32" rx="38" ry="11" fill={fillAlt} stroke={stroke} strokeWidth="2.3" />
            <path
              d="M52,84 A38,11 0 0,1 128,84"
              fill="none"
              stroke={stroke}
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.55"
            />
            <line x1="90" y1="32" x2="128" y2="32" stroke={highlight} strokeWidth="2" />
            <text x="109" y="28" textAnchor="middle" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              r
            </text>
            <text x="136" y="62" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
          </g>
        );

      case 'limas':
        return (
          <g>
            <polygon
              points="40,88 112,88 136,68 64,68"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="90" y1="16" x2="40" y2="88" stroke={stroke} strokeWidth="2.3" />
            <line x1="90" y1="16" x2="112" y2="88" stroke={stroke} strokeWidth="2.3" />
            <line x1="90" y1="16" x2="136" y2="68" stroke={stroke} strokeWidth="2.3" />
            <line x1="90" y1="16" x2="64" y2="68" stroke={stroke} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
            <line x1="90" y1="16" x2="90" y2="78" stroke={highlight} strokeWidth="2" strokeDasharray="4 3" />
            <text x="95" y="54" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
          </g>
        );

      case 'kerucut':
        return (
          <g>
            <path
              d="M90,16 L50,86 A40,11 0 0,0 130,86 Z"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path
              d="M50,86 A40,11 0 0,1 130,86"
              fill="none"
              stroke={stroke}
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.55"
            />
            <line x1="90" y1="16" x2="90" y2="86" stroke={highlight} strokeWidth="2" strokeDasharray="4 3" />
            <line x1="90" y1="86" x2="130" y2="86" stroke={accent} strokeWidth="2" />
            <text x="82" y="56" textAnchor="end" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              t
            </text>
            <text x="110" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
              r
            </text>
            <text x="117" y="48" fontSize="12" fontWeight="800" fill={stroke} fontFamily="monospace">
              s
            </text>
          </g>
        );

      case 'bola':
        return (
          <g>
            <circle cx="90" cy="58" r="38" fill={fillSoft} stroke={stroke} strokeWidth="2.3" />
            <ellipse cx="90" cy="58" rx="38" ry="12" fill="none" stroke={stroke} strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx="90" cy="58" r="2.6" fill={stroke} />
            <line x1="90" y1="58" x2="128" y2="58" stroke={highlight} strokeWidth="2.2" />
            <text x="109" y="52" textAnchor="middle" fontSize="12" fontWeight="800" fill={highlight} fontFamily="monospace">
              r
            </text>
          </g>
        );

      case 'setengah-bola':
        return (
          <g>
            <path d="M50,52 A40,40 0 0,0 130,52 Z" fill={fillSoft} stroke={stroke} strokeWidth="2.3" />
            <ellipse cx="90" cy="52" rx="40" ry="11" fill={fillAlt} stroke={stroke} strokeWidth="2.3" />
            <line x1="90" y1="52" x2="130" y2="52" stroke={highlight} strokeWidth="2" />
            <text x="110" y="48" textAnchor="middle" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              r
            </text>
          </g>
        );

      case 'pythagoras-umum':
        return (
          <g>
            <polygon
              points="46,92 134,92 46,24"
              fill={revealed ? fillAlt : fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="46" y="80" width="12" height="12" fill="none" stroke={highlight} strokeWidth="2" />
            <text x="36" y="60" textAnchor="end" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              a
            </text>
            <text x="90" y="107" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="monospace">
              b
            </text>
            <text x="98" y="53" fontSize="13" fontWeight="900" fill={highlight} fontFamily="monospace">
              c
            </text>
          </g>
        );

      case 'pythagoras-jenis':
        return (
          <g>
            <polygon
              points="40,90 112,90 144,34"
              fill={fillAlt}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M98,90 A16,16 0 0,0 120,76" fill="none" stroke={highlight} strokeWidth="2" />
            <text x="76" y="105" textAnchor="middle" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              a
            </text>
            <text x="134" y="68" fontSize="11" fontWeight="700" fill={stroke} fontFamily="monospace">
              b
            </text>
            <text x="84" y="54" fontSize="12" fontWeight="900" fill={highlight} fontFamily="monospace">
              c (terpanjang)
            </text>
          </g>
        );

      case 'segitiga-45':
        return (
          <g>
            <polygon
              points="52,92 126,92 52,18"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="52" y="81" width="11" height="11" fill="none" stroke={stroke} strokeWidth="1.6" />
            <text x="58" y="39" fontSize="10" fontWeight="800" fill={highlight} fontFamily="monospace">
              45°
            </text>
            <text x="98" y="86" fontSize="10" fontWeight="800" fill={highlight} fontFamily="monospace">
              45°
            </text>
            {revealed && (
              <>
                <text x="43" y="58" textAnchor="end" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
                  1
                </text>
                <text x="89" y="106" textAnchor="middle" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
                  1
                </text>
                <text x="96" y="50" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
                  √2
                </text>
              </>
            )}
          </g>
        );

      case 'segitiga-30-60':
        return (
          <g>
            <polygon
              points="42,92 142,92 42,34"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="42" y="81" width="11" height="11" fill="none" stroke={stroke} strokeWidth="1.6" />
            <text x="48" y="55" fontSize="10" fontWeight="800" fill={highlight} fontFamily="monospace">
              60°
            </text>
            <text x="108" y="86" fontSize="10" fontWeight="800" fill={highlight} fontFamily="monospace">
              30°
            </text>
            {revealed && (
              <>
                <text x="33" y="65" textAnchor="end" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
                  1
                </text>
                <text x="92" y="106" textAnchor="middle" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
                  √3
                </text>
                <text x="98" y="56" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
                  2
                </text>
              </>
            )}
          </g>
        );

      case 'sudut-dasar':
        return (
          <g>
            <line x1="25" y1="78" x2="155" y2="78" stroke={stroke} strokeWidth="2.2" />
            <line x1="90" y1="78" x2="48" y2="34" stroke={highlight} strokeWidth="2.5" />
            <path d="M110,78 A20,20 0 1,0 76,64" fill={fillAlt} stroke={highlight} strokeWidth="2" />
            <text x="95" y="45" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              180°–360°
            </text>
          </g>
        );

      case 'sudut-berpenyiku':
        return (
          <g>
            <line x1="48" y1="22" x2="48" y2="92" stroke={stroke} strokeWidth="2.5" />
            <line x1="48" y1="92" x2="136" y2="92" stroke={stroke} strokeWidth="2.5" />
            <line x1="48" y1="92" x2="112" y2="38" stroke={highlight} strokeWidth="2.2" />
            <rect x="48" y="80" width="12" height="12" fill="none" stroke={stroke} strokeWidth="1.5" />
            <text x="64" y="64" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
              α
            </text>
            <text x="88" y="82" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              β
            </text>
          </g>
        );

      case 'sudut-berpelurus':
        return (
          <g>
            <line x1="26" y1="84" x2="154" y2="84" stroke={stroke} strokeWidth="2.5" />
            <line x1="90" y1="84" x2="120" y2="32" stroke={highlight} strokeWidth="2.3" />
            <path d="M68,84 A22,22 0 0,1 112,84" fill={fillSoft} stroke={accent} strokeWidth="1.8" />
            <text x="70" y="68" fontSize="11" fontWeight="800" fill={accent} fontFamily="monospace">
              α
            </text>
            <text x="114" y="74" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              β
            </text>
          </g>
        );

      case 'sudut-bertolak-belakang':
        return (
          <g>
            <line x1="36" y1="26" x2="144" y2="90" stroke={stroke} strokeWidth="2.5" />
            <line x1="36" y1="90" x2="144" y2="26" stroke={stroke} strokeWidth="2.5" />
            <path d="M74,48 A18,18 0 0,1 106,48" fill={fillAlt} stroke={highlight} strokeWidth="2" />
            <path d="M74,68 A18,18 0 0,0 106,68" fill={fillAlt} stroke={highlight} strokeWidth="2" />
            <text x="90" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              ∠A
            </text>
            <text x="90" y="92" textAnchor="middle" fontSize="11" fontWeight="800" fill={highlight} fontFamily="monospace">
              ∠B
            </text>
          </g>
        );

      case 'garis-sejajar':
        return (
          <g>
            <line x1="24" y1="38" x2="156" y2="38" stroke={stroke} strokeWidth="2.4" />
            <line x1="24" y1="80" x2="156" y2="80" stroke={stroke} strokeWidth="2.4" />
            <line x1="60" y1="14" x2="122" y2="104" stroke={highlight} strokeWidth="2.4" />
            <circle cx="77" cy="38" r="3" fill={highlight} />
            <circle cx="105" cy="80" r="3" fill={highlight} />
            <text x="92" y="32" fontSize="10" fontWeight="800" fill={accent} fontFamily="monospace">
              ∠A
            </text>
            <text x="119" y="74" fontSize="10" fontWeight="800" fill={accent} fontFamily="monospace">
              ∠B
            </text>
          </g>
        );

      case 'sudut-segitiga':
        return (
          <g>
            <polygon
              points="36,88 128,88 86,22"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <line x1="128" y1="88" x2="158" y2="88" stroke={highlight} strokeWidth="2" strokeDasharray="4 2" />
            <text x="52" y="81" fontSize="10" fontWeight="800" fill={accent} fontFamily="monospace">
              A
            </text>
            <text x="86" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill={accent} fontFamily="monospace">
              B
            </text>
            <text x="112" y="81" fontSize="10" fontWeight="800" fill={stroke} fontFamily="monospace">
              C
            </text>
            <text x="136" y="77" fontSize="10" fontWeight="800" fill={highlight} fontFamily="monospace">
              luar
            </text>
          </g>
        );

      case 'sudut-poligon':
        return (
          <g>
            <polygon
              points="90,16 132,44 116,94 64,94 48,44"
              fill={fillSoft}
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <line x1="90" y1="16" x2="64" y2="94" stroke={highlight} strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="90" y1="16" x2="116" y2="94" stroke={highlight} strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="90" y="108" textAnchor="middle" fontSize="11" fontWeight="800" fill={stroke} fontFamily="monospace">
              segi-n
            </text>
          </g>
        );

      case 'sudut-lingkaran':
        return (
          <g>
            <circle cx="90" cy="58" r="38" fill={fillSoft} stroke={stroke} strokeWidth="2.2" />
            <circle cx="90" cy="58" r="3" fill={stroke} />
            <polyline points="62,84 90,58 118,84" fill="none" stroke={highlight} strokeWidth="2.2" />
            <polyline points="62,84 90,20 118,84" fill="none" stroke={accent} strokeWidth="2.2" />
            <text x="90" y="72" textAnchor="middle" fontSize="10" fontWeight="800" fill={highlight} fontFamily="monospace">
              α
            </text>
            <text x="90" y="38" textAnchor="middle" fontSize="10" fontWeight="800" fill={accent} fontFamily="monospace">
              β
            </text>
          </g>
        );
    }
  };

  return (
    <div className="flex items-center justify-center">
      <svg
        width="180"
        height="116"
        viewBox="0 0 180 116"
        className="max-w-full h-auto select-none"
        aria-hidden="true"
      >
        {renderShape()}
      </svg>
    </div>
  );
};
