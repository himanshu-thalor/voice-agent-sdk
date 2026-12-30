// Draws a product in its own colour, so the shop needs no photo files.
import type { ReactNode } from "react";
import type { Product } from "../products.ts";

// The outline of each kind of product, on a page of 300 by 400.
const outlines: Record<string, string> = {
  tshirt: "M108 84C120 104 180 104 192 84L238 104C252 112 258 122 264 138L282 188L238 206L222 176L224 334C200 344 100 344 76 334L78 176L62 206L18 188L36 138C42 122 48 112 62 104Z",
  shirt: "M118 74C132 88 168 88 182 74L228 92C242 98 249 108 253 124L278 292L242 300L220 176L222 342C200 352 100 352 78 342L80 176L58 300L22 292L47 124C51 108 58 98 72 92Z",
  hoodie: "M112 92C124 60 176 60 188 92L230 106C244 112 251 122 255 138L280 306L240 314L222 196L223 338C200 348 100 348 77 338L78 196L60 314L20 306L45 138C49 122 56 112 70 106Z",
  jacket: "M112 78C128 92 172 92 188 78L232 96C246 102 253 112 257 128L282 300L242 308L223 188L224 322C200 330 100 330 76 322L77 188L58 308L18 300L43 128C47 112 54 102 68 96Z",
  kurta: "M118 56C130 72 170 72 182 56L224 72C238 78 245 88 249 104L268 238L236 244L218 156L236 366C200 376 100 376 64 366L82 156L64 244L32 238L51 104C55 88 62 78 76 72Z",
  anarkali: "M118 52C130 70 170 70 182 52L220 66C234 72 240 82 244 96L262 214L232 220L212 146L206 172L262 362C210 382 90 382 38 362L94 172L88 146L68 220L38 214L56 96C60 82 66 72 80 66Z",
  dress: "M110 58L122 54C130 92 170 92 178 54L190 58C192 84 202 102 212 112L200 176L254 338C204 360 96 360 46 338L100 176L88 112C98 102 108 84 110 58Z",
  jeans: "M88 52H212L236 366H168L151 160L132 366H64Z",
  saree: "M116 62C128 78 172 78 184 62L214 80L228 144L200 150L195 126L194 184C222 246 238 314 242 360C190 378 110 378 58 360C62 314 78 246 106 184L105 126L100 150L72 144L86 80Z",
  sneaker: "M34 208C52 216 74 212 88 190L104 172C116 184 134 184 146 174L184 222C206 236 244 238 262 252C272 260 274 272 272 284H32C26 258 28 232 34 208Z",
  heel: "M44 172C62 186 86 186 104 200C140 230 176 262 232 264C256 264 268 274 268 286H190C150 286 122 262 94 246L88 292H64L62 230C50 216 42 196 44 172Z",
  handbag: "M62 180H238L258 330C258 340 252 346 242 346H58C48 346 42 340 42 330Z",
  backpack: "M150 66C206 66 234 106 234 160V322C234 340 224 350 206 350H94C76 350 66 340 66 322V160C66 106 94 66 150 66Z",
  watch: "M150 138A66 66 0 1 1 150 270A66 66 0 1 1 150 138Z",
};

// Seams, buttons, soles and straps. "dark" and "light" are thin lines over the colour.
const details: Record<string, ReactNode> = {
  tshirt: <><path className="dark" d="M108 84C120 116 180 116 192 84M78 176L76 150M222 176L224 150M78 322C104 330 196 330 222 322M24 174L68 192M276 174L232 192" /></>,
  shirt: <><path className="light fill" d="M118 74L108 88L136 118L150 98L164 118L192 88L182 74C168 90 132 90 118 74Z" /><path className="dark" d="M118 74L108 88L136 118L150 98L164 118L192 88L182 74M143 108V348M157 108V348M176 150H206V182L191 190L176 182Z" /><path className="dots" d="M150 134V336" /></>,
  hoodie: <><path className="dark fill" d="M122 92C132 74 168 74 178 92C172 116 160 124 150 126C140 124 128 116 122 92Z" /><path className="dark" d="M112 92C116 124 138 134 150 136C162 134 184 124 188 92M104 246H196L212 304H88ZM78 322H222" /><path className="light" d="M138 130V178M162 130V178" /></>,
  jacket: <><path className="light fill" d="M112 78L102 98L134 134L150 104L166 134L198 98L188 78C172 96 128 96 112 78Z" /><path className="dark" d="M112 78L102 98L134 134L150 104L166 134L198 98L188 78M150 104V326M92 160H132V192H92ZM168 160H208V192H168ZM92 236L114 278M208 236L186 278M77 306H223" /></>,
  kurta: <><path className="dark" d="M118 56C130 80 170 80 182 56M144 74V168H156V74M64 366L88 286M236 366L212 286" /><path className="gold" d="M38 230L68 224M262 230L232 224M66 356C104 366 196 366 234 356" /><path className="dots" d="M150 90V160" /></>,
  anarkali: <><path className="dark" d="M150 174V374M120 174L92 372M180 174L208 372" /><path className="gold" d="M118 52C130 78 170 78 182 52M94 172C120 182 180 182 206 172M42 352C96 372 204 372 258 352M42 206L68 212M258 206L232 212" /></>,
  dress: <><path className="dark" d="M100 176C130 186 170 186 200 176M150 184V354M124 182L98 348M176 182L202 348" /></>,
  jeans: <><path className="dark" d="M86 74H214M150 74V160M150 74C166 96 164 124 150 134M96 76C98 98 116 104 130 76M204 76C202 98 184 104 170 76M66 350H133M167 350H234" /><path className="light" d="M100 118L90 330M200 118L210 330" /></>,
  saree: <><path className="dark" d="M116 62C128 88 172 88 184 62M134 206L112 370M148 206L140 373M162 206L170 373M176 206L200 370" /><path className="light fill" d="M176 66L208 77L198 128L142 214L98 352L62 344L104 200Z" /><path className="gold" d="M176 66L104 200L62 344L98 352L142 214L198 128L208 77M60 350C110 368 190 368 240 350M74 138L100 143M226 138L200 143" /></>,
  sneaker: <><path className="sole" d="M30 280H274C278 296 270 306 256 306H48C34 306 28 296 30 280Z" /><path className="dark" d="M88 190C96 224 130 246 184 222M54 214C60 246 58 262 52 280M200 280C204 258 222 246 246 244" /><path className="light" d="M112 196L132 178M124 210L146 188M138 222L158 200M154 230L172 212" /></>,
  heel: <><path className="dark" d="M44 172C70 204 92 208 112 226C150 258 180 274 268 280M62 230C74 240 84 244 94 246" /></>,
  handbag: <><path className="strap" d="M98 182C98 88 202 88 202 182" /><path className="dark" d="M56 224H244M62 196H238M98 182V206M202 182V206" /><path className="gold fill" d="M136 212H164V240H136Z" /></>,
  backpack: <><path className="strap" d="M124 68C124 34 176 34 176 68" /><path className="dark" d="M66 176H234M92 220H208V322H92ZM92 250H208M150 66V176" /><path className="light" d="M112 236H188" /></>,
  watch: <><path className="band" d="M116 146L122 46H178L184 146ZM116 262L122 362H178L184 262Z" /><circle cx="150" cy="204" r="62" className="case" /><circle cx="150" cy="204" r="50" className="face" /><path className="hands" d="M150 204V170M150 204L174 216M150 160V166M150 242V248M106 204H112M188 204H194" /></>,
};

// Where the shadow is. Clothes hang, so theirs is at the bottom.
const floors: Record<string, number> = { sneaker: 310, heel: 296, handbag: 350, backpack: 354 };

function patternOf(kind: string | undefined) {
  if (kind === "stripes") return <path d="M0 6H28" stroke="white" strokeWidth="7" opacity=".8" />;
  if (kind === "checks") return <path d="M0 8H28M8 0V28M0 20H28M20 0V28" stroke="white" strokeWidth="4" opacity=".45" />;
  if (kind === "dots") return <circle cx="8" cy="8" r="3.500" fill="white" opacity=".75" />;
  return <g fill="white" opacity=".8"><circle cx="8" cy="5" r="3" /><circle cx="5" cy="10" r="3" /><circle cx="11" cy="10" r="3" /><circle cx="8" cy="8" r="2" fill="#f3c24b" /></g>;
}

export default function Picture({ product }: { product: Product }) {
  const { id, drawing, colour, pattern } = product;
  const outline = outlines[drawing];

  return (
    <svg className="picture" viewBox="0 0 300 400" aria-hidden="true">
      <defs>
        <linearGradient id={`shade${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity=".28" />
          <stop offset=".5" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity=".28" />
        </linearGradient>
        {pattern && <pattern id={`pattern${id}`} width="28" height="28" patternUnits="userSpaceOnUse">{patternOf(pattern)}</pattern>}
      </defs>
      <rect width="300" height="400" fill="#eeeef2" />
      <rect width="300" height="400" fill={colour} opacity=".12" />
      <ellipse cx="150" cy={floors[drawing] ?? 374} rx="108" ry="9" opacity=".14" />
      <g style={{ color: colour }}>
        <path d={outline} fill={colour} />
        {pattern && <path d={outline} fill={`url(#pattern${id})`} />}
        <path d={outline} fill={`url(#shade${id})`} stroke="black" strokeOpacity=".25" strokeWidth="1.500" />
        {details[drawing]}
      </g>
    </svg>
  );
}
