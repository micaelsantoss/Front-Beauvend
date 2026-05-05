import { useEffect, useState } from "react";
import { FilterSidebar } from "../../components/FilterSidebar";
import { Header } from "../../components/Header"
import { FaRegEdit } from "react-icons/fa";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import { IoTrashBinOutline } from "react-icons/io5";

export interface productProps{
    name: string;
    mark: string;
    category: string;
    description: string;
    composition: string;
    saleValue: number;
    quantity: number;
    condition: string;
    imagesData: { imageUrl: string }[];
    createdAt: Date;
    id: number;
    userId: number;
    status: string;
}

export function PostedProducts(){
    const [ publishedProductsList, setPublishedProductsList ] = useState<productProps[]>([]);
    const [ sketchProductsList, setSketchProductsList ] = useState<productProps[]>([]);
    const [ inactiveProductsList, setInactiveProductsList ] = useState<productProps[]>([]);
    const [ tab, setTab ] = useState("published");
    const navigate = useNavigate();

    const [filters, setFilters] = useState({
        categories: [] as string[],
        brands: [] as string[],
        conditions: [] as string[],
        priceMin: "",
        priceMax: "",
    });

    const [ appliedFilters, setAppliedFilters] = useState(filters);

    const filteredProducts = publishedProductsList.filter((product) => {
        return (
            (appliedFilters.categories.length === 0 || appliedFilters.categories.includes(product.category)) &&
            (appliedFilters.brands.length === 0 || appliedFilters.brands.includes(product.mark)) &&
            (appliedFilters.conditions.length === 0 || appliedFilters.conditions.includes(product.condition)) &&
            (appliedFilters.priceMin === "" || product.saleValue >= Number(appliedFilters.priceMin)) &&
            (appliedFilters.priceMax === "" || product.saleValue <= Number(appliedFilters.priceMax))
        );
    });

    const filteredSketchProducts = sketchProductsList.filter((product) => {
        return (
            (appliedFilters.categories.length === 0 || appliedFilters.categories.includes(product.category)) &&
            (appliedFilters.brands.length === 0 || appliedFilters.brands.includes(product.mark)) &&
            (appliedFilters.conditions.length === 0 || appliedFilters.conditions.includes(product.condition)) &&
            (appliedFilters.priceMin === "" || product.saleValue >= Number(appliedFilters.priceMin)) &&
            (appliedFilters.priceMax === "" || product.saleValue <= Number(appliedFilters.priceMax))
        );
    });

    const filteredInactiveProducts = inactiveProductsList.filter((product) => {
        return (
            (appliedFilters.categories.length === 0 || appliedFilters.categories.includes(product.category)) &&
            (appliedFilters.brands.length === 0 || appliedFilters.brands.includes(product.mark)) &&
            (appliedFilters.conditions.length === 0 || appliedFilters.conditions.includes(product.condition)) &&
            (appliedFilters.priceMin === "" || product.saleValue >= Number(appliedFilters.priceMin)) &&
            (appliedFilters.priceMax === "" || product.saleValue <= Number(appliedFilters.priceMax))
        );
    });

    useEffect(() => {
        async function loadProducts(){
            const products = await api.get("/product/userProducts");

            const sortedProducts = products.data.sort((a: productProps, b: productProps) => {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });

            setPublishedProductsList(sortedProducts.filter((p: productProps) => p.status === "PUBLISHED"));

            setSketchProductsList(sortedProducts.filter((p: productProps) => p.status === "SKETCH"));

            setInactiveProductsList(sortedProducts.filter((p: productProps) => p.status === "PAUSED"));
        }

        loadProducts();
    }, []);

    function applyFilters(newFilters = filters) {
        setAppliedFilters(newFilters);
    }

    return(
        <div>
            <Header/>
           <div className="flex min-h-screen bg-[#fbf9f8] flex-col pt-20">
                <div className="m-8">
                    <h1 className="font-bold text-3xl pb-3">
                        Meus Produtos
                    </h1>
                    <p className="text-(--texts)">
                        Uma escolha meticulosa de beleza e sofisticação para sua satisfação diária
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row">
                    <section>
                        <FilterSidebar filters={filters} setFilters={setFilters} onApply={applyFilters} qtdProducts={filteredProducts.length}/>
                    </section>

                    <div>
                        <div className="flex flex-col lg:flex-col-reverse items-center justify-center">
                            <button 
                                className="w-10/12 mb-5 md:w-6/12 border border-gray-300 rounded-full py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"

                                onClick={() => {navigate("/registerProduct")}}
                            >
                                Cadastrar Novo
                            </button>

                            <div className="flex gap-8 border-b border-gray-200 mb-4 w-10/12 m-auto lg:w-12/12">
                                {["published", "sketch", "inactive"].map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => setTab(t)}
                                        className={`hover:cursor-pointer pb-3 text-sm font-medium border-b-2 transition-colors ${
                                            tab === t
                                            ? "border-yellow-700 text-gray-900"
                                            : "border-transparent text-gray-400"
                                        }`}
                                    >
                                        {t === "published" ? "Publicados" : t === "sketch" ? "Rascunhos" : t === "inactive" ? "Inativos" : ""}
                                    </button>
                                ))}

                            </div>
                        </div>

                        {tab === "published" && (
                            <div>
                                {filteredProducts.length == 0 && (
                                    <p className="text-gray-400 text-sm mt-10 text-center w-full m-auto">Nenhum produto cadastrado com os filtros aplicados.</p>
                                )}

                                {filteredProducts.length > 0 && (
                                    <section className=" grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-20 items-start">
                                        {filteredProducts.map((product) => (
                                            <article
                                                key={product.id}
                                                className="w-9/12 mx-auto rounded-2xl mt-5 overflow-hidden pb-10 shadow-lg md:w-64 "
                                            >
                                                <div className="relative">
                                                    <button
                                                        className="bg-(--principal) absolute top-4 right-4 rounded-full p-2 cursor-pointer"
                                                    >
                                                        <IoTrashBinOutline size={20}/>
                                                    </button>

                                                    <button
                                                        onClick={() => navigate(`/editProduct/${product.id}`)}
                                                        className="bg-(--principal) absolute top-4 right-15 rounded-full p-2 cursor-pointer"
                                                    >
                                                        <FaRegEdit size={20} />
                                                    </button>

                                                    <img
                                                        src={product.imagesData?.[0]?.imageUrl ?? "/placeholder.jpg"}
                                                        alt={product.name}
                                                        className="rounded-t-2xl md:w-64 md:h-70 object-cover cursor-pointer"
                                                        onClick={() => {navigate(`/productInfo/${product.id}`)}}
                                                    />
                                                </div>

                                                <div className="mx-4 pt-4 flex flex-col gap-5">
                                                    <div className="flex justify-between">
                                                        <p className="text-(--texts) font-medium">{product.category}</p>
                                                        <p className="text-(--texts) font-medium">{product.condition}</p>
                                                    </div>

                                                    <div>
                                                        <h2 className="pb-2 font-bold text-xl line-clamp-2">{product.name}</h2>
                                                        <h2 className="font-bold">
                                                            {product.saleValue.toLocaleString("pt-BR", {
                                                            style: "currency",
                                                            currency: "BRL",
                                                            })}
                                                        </h2>
                                                    </div>

                                                </div>
                                            </article>
                                        ))}

                                        {publishedProductsList.length === 0 && (
                                            <p className="text-gray-400 text-sm mt-10">Nenhum produto disponível.</p>
                                        )}

                                    </section>
                                )}
                            </div>
                        )}

                        {tab === "sketch" && (
                            <div>
                                {filteredSketchProducts.length == 0 && (
                                    <p className="text-gray-400 text-sm mt-10 text-center w-full m-auto">Nenhum rascunho com os filtros aplicados.</p>
                                )}

                                {filteredSketchProducts.length > 0 && (
                                    <section className=" grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-20 items-start">
                                        {filteredSketchProducts.map((product) => (
                                            <article
                                                key={product.id}
                                                className="w-9/12 mx-auto rounded-2xl mt-5 overflow-hidden pb-10 shadow-lg md:w-64 "
                                            >
                                                <div className="relative">
                                                    <button
                                                        className="bg-(--principal) absolute top-4 right-4 rounded-full p-2 cursor-pointer"
                                                    >
                                                        <IoTrashBinOutline size={20}/>
                                                    </button>

                                                    <button
                                                        onClick={() => navigate(`/editProduct/${product.id}`)}
                                                        className="bg-(--principal) absolute top-4 right-15 rounded-full p-2 cursor-pointer"
                                                    >
                                                        <FaRegEdit size={20} />
                                                    </button>

                                                    <img
                                                        src={product.imagesData?.[0]?.imageUrl ?? "/placeholder.jpg"}
                                                        alt={product.name}
                                                        className="rounded-t-2xl md:w-64 md:h-70 object-cover cursor-pointer"
                                                        onClick={() => {navigate(`/productInfo/${product.id}`)}}
                                                    />
                                                </div>

                                                <div className="mx-4 pt-4 flex flex-col gap-5">
                                                    <div className="flex justify-between">
                                                        <p className="text-(--texts) font-medium">{product.category}</p>
                                                        <p className="text-(--texts) font-medium">{product.condition}</p>
                                                    </div>

                                                    <div>
                                                        <h2 className="pb-2 font-bold text-xl line-clamp-2">{product.name}</h2>
                                                        <h2 className="font-bold">
                                                            {product.saleValue.toLocaleString("pt-BR", {
                                                            style: "currency",
                                                            currency: "BRL",
                                                            })}
                                                        </h2>
                                                    </div>

                                                </div>
                                            </article>
                                        ))}

                                        {publishedProductsList.length === 0 && (
                                            <p className="text-gray-400 text-sm mt-10">Nenhum produto disponível.</p>
                                        )}

                                    </section>
                                )}
                            </div>
                        )}

                        {tab === "inactive" && (
                            <div>
                                {filteredInactiveProducts.length == 0 && (
                                    <p className="text-gray-400 text-sm mt-10 text-center w-full m-auto">Nenhum produto inativo com os filtros aplicados.</p>
                                )}

                                {filteredInactiveProducts.length > 0 && (
                                    <section className=" grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-20 items-start">
                                        {filteredInactiveProducts.map((product) => (
                                            <article
                                                key={product.id}
                                                className="w-9/12 mx-auto rounded-2xl mt-5 overflow-hidden pb-10 shadow-lg md:w-64 "
                                            >
                                                <div className="relative">
                                                    <button
                                                        className="bg-(--principal) absolute top-4 right-4 rounded-full p-2 cursor-pointer"
                                                    >
                                                        <IoTrashBinOutline size={20}/>
                                                    </button>

                                                    <button
                                                        onClick={() => navigate(`/editProduct/${product.id}`)}
                                                        className="bg-(--principal) absolute top-4 right-15 rounded-full p-2 cursor-pointer"
                                                    >
                                                        <FaRegEdit size={20} />
                                                    </button>

                                                    <img
                                                        src={product.imagesData?.[0]?.imageUrl ?? "/placeholder.jpg"}
                                                        alt={product.name}
                                                        className="rounded-t-2xl md:w-64 md:h-70 object-cover cursor-pointer"
                                                        onClick={() => {navigate(`/productInfo/${product.id}`)}}
                                                    />
                                                </div>

                                                <div className="mx-4 pt-4 flex flex-col gap-5">
                                                    <div className="flex justify-between">
                                                        <p className="text-(--texts) font-medium">{product.category}</p>
                                                        <p className="text-(--texts) font-medium">{product.condition}</p>
                                                    </div>

                                                    <div>
                                                        <h2 className="pb-2 font-bold text-xl line-clamp-2">{product.name}</h2>
                                                        <h2 className="font-bold">
                                                            {product.saleValue.toLocaleString("pt-BR", {
                                                            style: "currency",
                                                            currency: "BRL",
                                                            })}
                                                        </h2>
                                                    </div>

                                                </div>
                                            </article>
                                        ))}

                                        {inactiveProductsList.length === 0 && (
                                            <p className="text-gray-400 text-sm mt-10">Nenhum produto disponível.</p>
                                        )}

                                    </section>
                                )}
                            </div>
                        )}

                    </div>

                </div>
            </div> 
        </div>
        
    )
}