import { useState } from "react";
import { IoFilterOutline, IoCloseOutline } from "react-icons/io5";

const categories = ["Skincare", "Maquiagem", "Perfumes", "Cabelos", "Corpo", "Outros"];
const brands = ["Chanel", "Dior", "Guerlain", "La Mer", "Aesop"];
const conditions = ["Novo", "Semi_novo", "Usado"];

interface Filters {
  categories: string[];
  brands: string[];
  conditions: string[];
  priceMin: string;
  priceMax: string;
}

interface FilterProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  onApply: (filters?: Filters) => void;
  qtdProducts: number;
}

interface FilterContentProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  toggleItem: (key: keyof Filters, value: string) => void;
}

function FilterContent({ filters, setFilters, toggleItem }: FilterContentProps) {
  return (
    <div className="flex flex-col gap-6">

      {/* Categorias */}
      <div>
        <p className="text-sm font-medium mb-3">Categorias</p>
        {categories.map((cat) => (
          <label key={cat} className="flex items-center gap-2 mb-2 cursor-pointer">
            <input
              type="checkbox"
              className="accent-yellow-700 w-3.5 h-3.5"
              checked={filters.categories.includes(cat)}
              onChange={() => toggleItem("categories", cat)}
            />
            <span className="text-sm text-gray-500">{cat}</span>
          </label>
        ))}
      </div>

      <hr className="border-gray-100" />

      {/* Condição */}
      <div>
        <p className="text-sm font-medium mb-3">Condição</p>
        <div className="flex gap-2 flex-wrap">
          {conditions.map((cond) => (
            <button
              key={cond}
              onClick={() => toggleItem("conditions", cond)}
              className={`px-3 py-1.5 rounded-full border text-xs transition-all ${
                filters.conditions.includes(cond)
                  ? "bg-yellow-700 border-yellow-700 text-white"
                  : "border-gray-200 text-gray-500 hover:border-gray-400"
              }`}
            >
              {cond}
            </button>
          ))}
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Preço */}
      <div>
        <p className="text-sm font-medium mb-3">Preço</p>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="R$ mín"
            value={filters.priceMin}
            onChange={(e) =>
              setFilters((p) => ({ ...p, priceMin: e.target.value }))
            }
            className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm bg-gray-50 outline-none focus:border-yellow-700"
          />
          <input
            type="number"
            placeholder="R$ máx"
            value={filters.priceMax}
            onChange={(e) =>
              setFilters((p) => ({ ...p, priceMax: e.target.value }))
            }
            className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm bg-gray-50 outline-none focus:border-yellow-700"
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>R$ 50</span><span>R$ 2.000+</span>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Marcas */}
      <div>
        <p className="text-sm font-medium mb-3">Marcas</p>
        {brands.map((brand) => (
          <label key={brand} className="flex items-center gap-2 mb-2 cursor-pointer">
            <input
              type="checkbox"
              className="accent-yellow-700 w-3.5 h-3.5"
              checked={filters.brands.includes(brand)}
              onChange={() => toggleItem("brands", brand)}
            />
            <span className="text-sm text-gray-500">{brand}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function FilterSidebar({ filters, setFilters, onApply, qtdProducts }: FilterProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  function toggleItem(key: keyof Filters, value: string) {
    setFilters((prev) => {
      const arr = prev[key] as string[];
      return {
        ...prev,
        [key]: arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value],
      };
    });
  }

  function clearFilters() {
    const empty = {
      categories: [],
      brands: [],
      conditions: [],
      priceMin: "",
      priceMax: "",
    };

    setFilters(empty);
    onApply(empty);
  }

  const activeFilters = [
    ...filters.categories,
    ...filters.brands,
    ...filters.conditions,
    ...(filters.priceMin ? [`Preço ≥ R$ ${filters.priceMin}`] : []),
    ...(filters.priceMax ? [`Preço ≤ R$ ${filters.priceMax}`] : []),
  ];

  return (
    <div className="flex gap-6 px-6 py-6">

      {/* Sidebar */}
      <aside className="hidden lg:block w-52 shrink-0">
        <FilterContent
          filters={filters}
          setFilters={setFilters}
          toggleItem={toggleItem}
        />
      </aside>

      {/* Área principal */}
      <main className="flex-1 min-w-0">

        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-medium">
            Catálogo{" "}
            <span className="text-sm font-normal text-gray-400">{qtdProducts} {qtdProducts === 1 ? "item" : "itens"}</span>
          </h1>

          <button
            onClick={() => {
              onApply();
              setDrawerOpen(false);
            }}
            className="lg:hidden flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
          >
            <IoFilterOutline size={16} />
            Filtros
          </button>
        </div>

        {/* Tags */}
        {activeFilters.length > 0 && (
          <div className="flex flex-col gap-2 mb-4">
            {activeFilters.map((f) => (
              <span
                key={f}
                className="flex items-center gap-1 bg-gray-100 rounded-full px-3 py-1 text-xs text-gray-600 justify-between"
              >
                {f}
                <button
                  onClick={() => {
                    const updatedFilters = { ...filters };

                    if (filters.categories.includes(f)) {
                      updatedFilters.categories =
                        updatedFilters.categories.filter((v) => v !== f);
                    }

                    if (filters.brands.includes(f)) {
                      updatedFilters.brands =
                        updatedFilters.brands.filter((v) => v !== f);
                    }

                    if (filters.conditions.includes(f)) {
                      updatedFilters.conditions =
                        updatedFilters.conditions.filter((v) => v !== f);
                    }

                    if (f.startsWith("Preço ≥ R$")) {
                      updatedFilters.priceMin = "";
                    }

                    if (f.startsWith("Preço ≤ R$")) {
                      updatedFilters.priceMax = "";
                    }

                    setFilters(updatedFilters);
                    onApply(updatedFilters);
                  }}
                  className="text-gray-400 hover:text-gray-700 ml-0.5 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}

            <button
              onClick={clearFilters}
              className="text-xs text-yellow-700 underline cursor-pointer"
            >
              Limpar tudo
            </button>

            <button
              onClick={() => {
                onApply();
                setDrawerOpen(false);
              }}
              className="hidden lg:block w-full mt-2 bg-yellow-700 text-white rounded-full py-3 text-sm font-medium cursor-pointer"
            >
              Ver resultados
            </button>
          </div>
        )}
      </main>

      {/* Drawer mobile */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setDrawerOpen(false)}
          />

          <div className="fixed top-0 left-0 h-full w-72 bg-white z-50 overflow-y-auto p-5 lg:hidden">
            <div className="flex items-center justify-between mb-5">
              <span className="font-medium">Filtros</span>
              <div className="flex items-center gap-3">
                <button onClick={clearFilters} className="text-sm text-yellow-700">
                  Limpar
                </button>
                <button onClick={() => setDrawerOpen(false)}>
                  <IoCloseOutline size={22} className="text-gray-500" />
                </button>
              </div>
            </div>

            <FilterContent
              filters={filters}
              setFilters={setFilters}
              toggleItem={toggleItem}
            />

            <button
              onClick={() => {
                onApply();
                setDrawerOpen(false);
              }}
              className="w-full mt-6 bg-yellow-700 text-white rounded-full py-3 text-sm font-medium"
            >
              Ver resultados
            </button>
          </div>
        </>
      )}
    </div>
  );
}