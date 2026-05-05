import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Header } from "../../components/Header"
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import { IoTrashBin } from "react-icons/io5";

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

export function Favorites(){
    const [ productsList, setProductsList ] = useState<productProps[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        async function loadFavorites(){
            const response = await api.get("/favorites");

            setProductsList(response.data);
        }

        loadFavorites();
    }, []);

    async function removeFavorite(id: number){
        await api.post(`/favorites/${id}`);
        const newList = productsList.filter((p) => p.id !== id);

        setProductsList(newList);
    }

    return(
        <div>
            <Header/>
           <div className="flex min-h-screen bg-[#fbf9f8] flex-col pt-20">
                <div className="m-8 text-center">
                    <h1 className="font-bold text-3xl pb-3">
                        Meus favoritos
                    </h1>
                    <p className="text-(--texts)">
                        Uma escolha meticulosa de beleza e sofisticação para sua satisfação diária
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row mx-10">
                    {productsList.length === 0 && (
                        <p className="text-gray-400 text-sm mt-10 text-center w-full m-auto">Nenhum produto salvo na sua lista de favoritos</p>
                    )}

                    {productsList.length > 0 && (
                        <section className=" grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-20 items-start">
                            {productsList.map((product) => (
                                <article
                                    key={product.id}
                                    className="w-9/12 mx-auto rounded-2xl mt-5 overflow-hidden pb-10 shadow-lg md:w-64 "
                                >
                                    <div className="relative">
                                        <button
                                            onClick={() => removeFavorite(product.id)}
                                            className="bg-(--principal) absolute top-4 right-4 rounded-full p-2 cursor-pointer"
                                        >
                                            <IoTrashBin size={20} />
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

                        </section>
                    )}

                </div>
            </div> 
        </div>
        
    )
}