import { vowOrder, vowArray, idvow, vowid, defineVow } from "./logics/Vows";
import { idarcana, defineArcana } from "./logics/Arcs";
import { useState, useEffect } from "react";
import { numObs } from "./logics/Obfuscate";
import { examples } from "./logics/Examples";

const numObsR = Object.fromEntries(Object.entries(numObs).map(([key, value]) => [value, key]));

export default function App() {
  const [arc, setArc] = useState("");
  const [vow, setVow] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [shareableURL, setShareableURL] = useState("");

  useEffect(() => {
    const searchParam = new URLSearchParams(window.location.search);
    const url = new URL(window.location.origin);
    const paramVow = searchParam.get("vow");
    const paramArc = searchParam.get("arc");

    if (paramVow) {
      url.searchParams.set("vow", paramVow);
      setVow(paramVow.match(/[a-zA-Z]\d+/g) ?? []);
    }

    if (paramArc) {
      url.searchParams.set("arc", paramArc);
      setArc(paramArc);
    }
  }, []);

  // Tool Selection Functions
  function addCard(value: number, prev: string) {
    const key = value.toString() as keyof typeof numObs;

    if (prev.includes(numObs[key])) {
      return setArc((prev) => prev.replace(numObs[key], ""));
    }
    return setArc(prev.concat(numObs[key]));
  }

  function addVow(value: number) {
    setVow((prev) => {
      const vow = idvow[value];
      const vowLength = vowArray(vow).length;
      const obsId = numObs[String(vowid[vow as keyof typeof vowid]) as keyof typeof numObs];
      const targetVow = prev.find((item) => item.startsWith(`${obsId}`));
      if (targetVow) {
        const level = +targetVow.replace(`${obsId}`, "");
        const currentIndex = vowArray(vow).indexOf(level);
        const nextIndex = (currentIndex + 1) % vowLength;
        const currentIndexValue = vowArray(vow)[nextIndex];
        const removeItemArray = prev.slice().filter((item) => !item.startsWith(`${obsId}`));
        if (currentIndexValue === 0) return [...removeItemArray];
        return [...removeItemArray, `${obsId}${currentIndexValue}`];
      } else {
        const currentIndexValue = vowArray(vow)[1];
        return [...prev, `${obsId}${currentIndexValue}`];
      }
    });
  }

  // Sharebale Functions
  const generateShareableURL = () => {
    const url = new URL(window.location.origin);
    if (vow.length > 0) {
      const vowString = vow.join("");
      url.searchParams.set("vow", vowString);
    }
    if (arc !== "") {
      url.searchParams.set("arc", arc);
    }

    const newURL = url.toString();
    setShareableURL(newURL);
  };
  const copyURLToClipboard = () => {
    navigator.clipboard.writeText(shareableURL).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset "Copied!" message after 2 seconds
    });
  };

  // Display Variables
  const totalFearCount = vow.reduce((acc, item) => {
    const value = +item.slice(1);
    return (acc += value);
  }, 0);

  const totalArcCount = arc.split("").reduce((acc, item) => {
    const arcValue = +numObsR[item] + 1;
    return (acc += defineArcana(arcValue.toString()).g || 0);
  }, 0);

  const displayArcanaStore = () => {
    const varArray = arc.split("");
    const keys = varArray.map((ite) => [(+numObsR[ite] + 1).toString()]);
    return keys;
  };

  const displayVowStore = () => {
    const varArray = vow.map((ite) => vowOrder[+numObsR[ite.slice(0, 1)] - 1]);
    return varArray;
  };
  return (
    <>
      <main className="text-gray-300 font-[OpenSan] text-[12px] md:text-[13px] select-none">
        {/* Background Color */}
        <div className="fixed h-full w-full bg-[#131111] -z-10" />
        {/* Shareable Header */}
        <div className="max-w-250 mx-auto px-2 py-1 pt-2">
          <div className="flex flex-wrap gap-1">
            <button
              className="bg-[#1d1d2a] border border-gray-400 rounded px-2 py-1 hover:scale-95 transition-all duration-150 font-[Mont] text-[11px] text-center cursor-pointer"
              onClick={generateShareableURL}
            >
              Generate URL
            </button>
            <button
              className="bg-[#1d1d2a] border border-gray-400 rounded px-2 py-1 hover:scale-95 transition-all duration-150 font-[Mont] text-[11px] text-center cursor-pointer"
              onClick={copyURLToClipboard}
            >
              {isCopied ? "Copied!" : "Copy URL"}
            </button>
            <button
              className="bg-[#1d1d2a] border border-gray-400 rounded px-2 py-1 hover:scale-95 transition-all duration-150 font-[Mont] text-[11px] text-center cursor-pointer"
              onClick={() => {
                setArc("");
                setVow([]);
              }}
            >
              Reset
            </button>
          </div>
          <div className="w-full max-w-250 bg-[#28282b] text-white overflow-hidden p-2 truncate text-[12px] rounded my-2">
            {shareableURL || "No URL Generated Yet"}
          </div>
        </div>
        {/* Body Content */}
        {/* Recommendation */}
        <div className="max-w-250 mx-auto px-2 my-0.5">
          <div className="flex flex-wrap gap-2">
            {examples.map((obj, index) => (
              <button
                className={`min-w-25 rounded p-2 hover:scale-95 transition-all duration-150 ${arc === obj.payload || vow.join("") === obj.payload ? `bg-[#00ffaa] text-black` : `bg-[#1d1d2a] border border-gray-400`} font-[Mont] text-[11px] text-center cursor-pointer`}
                key={index}
                onClick={() => {
                  if (obj.type === "Arcana") {
                    setArc(obj.payload);
                  } else {
                    setVow(obj.payload.match(/[a-zA-Z]\d+/g) || []);
                  }
                }}
              >
                {obj.title} {obj.type}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 max-w-250 mx-auto lg:items-start">
          {/* Arcana Deck */}
          <div>
            <div className="p-2 grid grid-cols-5 gap-1 place-items-center">
              {Array.from({ length: 25 }).map((_, i) => (
                <div key={i} className="w-full h-full relative">
                  <div className="absolute top-0 right-0 h-4 w-4 bg-purple-700 rounded-full text-center z-40 flex items-center justify-center">
                    <span className="font-[Mont] text-[12px]">{defineArcana((i + 1).toString()).g}</span>
                  </div>
                  <img
                    src={
                      arc.includes(numObs[i.toString() as keyof typeof numObs])
                        ? `/Arcana/${i + 1}.png`
                        : `/Arcana/card.png`
                    }
                    alt="Arcana Cards"
                    className="max-h-30 max-w-25 mx-auto w-full cursor-pointer hover:scale-95 active:scale-105 transition-transform duration-150 "
                    draggable="false"
                    onClick={() => addCard(i, arc)}
                  />
                  <div className="font-[Mont] text-[13px] text-center">
                    {idarcana[(i + 1).toString() as keyof typeof idarcana]}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center text-[#00ffaa] font-[Mont] font-semibold text-[14px]">
              {totalArcCount} Grasp
            </div>
          </div>
          {/* Vows Calculator */}
          <div className="p-2 grid grid-cols-4 gap-1 relative">
            <div className="absolute bottom-4 right-4 text-[#00ffaa] font-[Mont] font-semibold text-[14px]">
              {totalFearCount} Fear
            </div>
            {Array.from({ length: 17 }).map((_, i) => {
              const target = numObs[String(vowid[vowOrder[i] as keyof typeof vowid]) as keyof typeof numObs];
              const hasVow = vow.find((ite) => ite.startsWith(target));
              const findIndexCurrent = Number(hasVow?.replace(`${target}`, ""));
              const valueIndex = vowArray(vowOrder[i]).indexOf(findIndexCurrent);
              return (
                <div
                  key={i}
                  className={`min-h-30 group cursor-pointer ${i === 16 && `col-span-2 col-start-2`}`}
                  onClick={() => addVow(i + 1)}
                >
                  <div className={`bg-[#1d1d2a] flex flex-col h-full text-center items-center justify-center relative`}>
                    <div className="absolute top-1 left-1">
                      {vowArray(vowOrder[i])
                        .slice(1)
                        .map((item, idx) => (
                          <div className="text-[10px]" key={idx}>
                            {item}
                          </div>
                        ))}
                    </div>
                    <img
                      src={`/Vows/${vowOrder[i]}.png`}
                      alt="Vows"
                      draggable="false"
                      className={`size-10 group-hover:scale-80 group-active:scale-110 transition-all duration-200 ${findIndexCurrent ? `drop-shadow-[0_0_15px_#D100D1]` : `opacity-50`}`}
                    />
                    <div className="font-[Mont] text-[13px] my-0.5">{vowOrder[i]}</div>
                    {/* Selection */}
                    <div className="flex gap-1">
                      {Array.from({ length: vowArray(vowOrder[i]).length - 1 }).map((_, index) => {
                        return (
                          <div
                            key={index}
                            className={`h-2 w-2 rounded ${index < valueIndex ? `bg-[#00ffaa]` : `bg-gray-400`}`}
                          />
                        );
                      })}
                    </div>
                    <div className="font-[Mont] my-0.5">{findIndexCurrent || ""}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Body Content End */}
        </div>
        {/* Check Values */}
        <div className="max-w-250 mx-auto px-2 my-8 grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            {displayArcanaStore()
              .sort((a, b) => +a - +b)
              .map((ite, index) => (
                <div key={index} className="py-1">
                  <div className="font-[Mont] text-[14px] text-white">{defineArcana(ite.toString()).card}</div>
                  <div className="text-[12px] text-gray-400">{defineArcana(ite.toString()).d}</div>
                </div>
              ))}
          </div>
          <div>
            {displayVowStore().map((ite, index) => (
              <div key={index} className="py-1 text-start md:text-end">
                <div className="font-[Mont] text-[14px] text-white">{ite}</div>
                <div className="text-[12px] text-gray-400">
                  <div>{defineVow(ite).d}</div>
                  <div>
                    {defineVow(ite).rank?.map((ite, index) => (
                      <div>
                        Rank {index + 1}: {ite}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
