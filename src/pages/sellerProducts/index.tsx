import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Header } from "../../components/Header"
import api from "../../services/api";
import { useNavigate, useParams } from "react-router-dom";

export interface productProps{
    name: string;
    mark: string;
    category: string;
    saleValue: number;
    quantity: number;
    condition: string;
    imagesData: { imageUrl: string }[];
    createdAt: Date;
    id: number;
    userId: number;
}

export function SellerProducts(){
    const [ productsList, setProductsList ] = useState<productProps[]>([]);
    const navigate = useNavigate();
    const { userId } = useParams();

    useEffect(() => {
        async function loadSellerProducts(){
            const response = await api.get(`/product/sellerProducts/${userId}`);

            setProductsList(response.data);
        }

        loadSellerProducts();
    }, []);

console.log(productsList)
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