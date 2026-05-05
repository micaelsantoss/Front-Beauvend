import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Header } from "../../components/Header"
import { FaHeart, FaRegHeart } from "react-icons/fa";
import api from "../../services/api";
import { useNavigate, useSearchParams } from "react-router-dom";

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

export function SearchResponse(){
    const [ productsList, setProductsList ] = useState<productProps[]>([]);
    const [ favorites, setFavorites ] = useState<number[]>([]);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const text = searchParams.get("text");

    const filteredProducts = productsList.filter((product) => {
        return (
            product.name.includes(text ?? "") ||
            product.mark.includes(text ?? "") ||
            product.category.includes(text ?? "") ||
            product.composition.includes(text ?? "")
        );
    });

    useEffect(() => {
        async function loadProducts(){
            const products = await api.get("/product");

            const sortedProducts = products.data.sort((a: productProps, b: productProps) => {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });

            setProductsList(sortedProducts);
        }

        loadProducts();
    }, []);

    function toggleFavorite(id: number) {
        setFavorites((prev) =>
        prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
        );
    }

    return(
        <div>
            <Header/>
           <div className="flex min-h-screen bg-[#fbf9f8] flex-col pt-20 px-20">
                <div className="m-8">
                    <h1 className="font-bold text-3xl pb-3">
                        Catálogo de Produtos
                    </h1>
                    <p className="text-(--texts)">
                        Uma escolha meticulosa de beleza e sofisticação para sua satisfação diária
                    </p>
                </div>

                {filteredProducts.length == 0 && (
                    <p className="text-gray-400 text-sm mt-10 text-center w-full m-auto">Nenhum produto encontrado com os filtros aplicados.</p>
                )}

                {filteredProducts.length > 0 && (
                    <section className=" grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-20 items-start">
                        {filteredProducts.map((product) => (
                            <article
                                key={product.id}
                                className="w-9/12 mx-auto rounded-2xl mt-5 overflow-hidden pb-10 shadow-lg md:w-64 "
                            >
                                <div className="relative">
                                    <button
                                        onClick={() => toggleFavorite(product.id)}
                                        className="bg-(--principal) absolute top-4 right-4 rounded-full p-2 cursor-pointer"
                                    >
                                    {favorites.includes(product.id)
                                        ? <FaHeart size={20} className="text-red-500" />
                                        : <FaRegHeart size={20} />
                                    }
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

                                    <Button>Adicionar às compras</Button>
                                </div>
                            </article>
                        ))}

                        {productsList.length === 0 && (
                            <p className="text-gray-400 text-sm mt-10">Nenhum produto disponível.</p>
                        )}

                    </section>
                )}

            </div> 
        </div>
        
    )
}