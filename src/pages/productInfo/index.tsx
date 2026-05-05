import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { FiChevronDown } from "react-icons/fi";
import { Header } from "../../components/Header";
import type { productProps } from "../home";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

interface UserProps {
  userName: string;
  profilePhoto: string;
}

export interface ImageProps{
  imageUrl: string;
}

export function ProductInfo() {
  const [ selectedImage, setSelectedImage ] = useState(0);
  const [ imagesUrl, setImagesUrl ] = useState<string[]>([]);
  const [ seller, setSeller ] = useState<UserProps>();
  const [ openAccordion, setOpenAccordion ] = useState<number | null>(null);
  const [ product, setProduct ] = useState<productProps>();
  const { productId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadProduct(){
      const response = await api.get(`/product/${productId}`);
     
       if (!response.data) {
        navigate("/");
        return;
      }

      const seller = await api.get(`/user/${response.data.userId}`);
    
      setSeller(seller.data);
      setProduct(response.data);
      setImagesUrl(response.data.imagesData.map((img: ImageProps) => img.imageUrl) || []);
    }

    loadProduct();
  }, [productId]);

  return (
    <div className="bg-(--principal) min-h-screen">
        <Header/>
      <section className="max-w-6xl mx-auto px-5 py-8 flex flex-col md:flex-row gap-8 md:gap-12 mt-20">

        <div className="w-full md:w-1/2 flex flex-col gap-3">

          <div className="relative rounded-2xl overflow-hidden aspect-square bg-gray-100">
            <img
              src={imagesUrl[selectedImage] ?? "/placeholder.jpg"}
              alt="Produto"
              className="w-full h-full object-cover"
            />
            
          </div>

          <div className="flex gap-2">
            {imagesUrl.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className={`rounded-xl overflow-hidden w-1/4 aspect-square border-2 transition-all ${
                  selectedImage === i
                    ? "border-yellow-600"
                    : "border-transparent opacity-60 hover:opacity-90"
                }`}
              >
                <img src={img} alt={`Miniatura ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="w-full md:w-1/2 flex flex-col">

          <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">
            Ethereal Collection — Organic
          </p>


          <h1 className="text-3xl md:text-4xl font-medium mb-3">
            {product?.name}
          </h1>

          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-2xl font-bold text-(--texts)">
              {product?.saleValue.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </h2>
            <span className="text-xs border border-gray-300 text-gray-500 px-2 py-0.5 rounded-full">
              Condição: {product?.condition}
            </span>
          </div>

          <p className="text-(--texts) text-sm leading-relaxed mb-6">
            {product?.description}
          </p>

          <Button className="w-full mb-6">
            Comprar Agora
          </Button>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm mb-6">
            <h2 className="text-lg font-semibold mb-4">Detalhes do produto</h2>

            <div className="grid grid-cols-2 gap-y-3 text-sm">
              <span className="text-gray-400">Categoria</span>
              <span className="font-medium text-(--texts)">
                {product?.category}
              </span>

              <span className="text-gray-400">Marca</span>
              <span className="font-medium text-(--texts)">
                {product?.mark}
              </span>

              <span className="text-gray-400">Quantidade</span>
              <span className="font-medium text-(--texts)">
                {product?.quantity}
              </span>

              <span className="text-gray-400">Data de postagem</span>
              <span className="font-medium text-(--texts)">
                {product?.createdAt &&
                  new Date(product.createdAt).toLocaleDateString("pt-BR")
                }
              </span>
            </div>
          </div>

          {product?.composition && (
            <div className="flex flex-col border-t border-gray-200">
              <div className="border-b border-gray-200">
                <button
                  onClick={() => setOpenAccordion(openAccordion === 0 ? null : 0)}
                  className="w-full flex justify-between items-center py-4 text-sm font-medium uppercase tracking-wider text-left cursor-pointer"
                >
                  Composição
                  <FiChevronDown
                    size={18}
                    className={`transition-transform duration-300 text-gray-400 ${
                      openAccordion === 0 ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openAccordion === 0 && (
                  <p className="text-sm text-gray-500 pb-4 leading-relaxed">
                    {product?.composition}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="bg-white shadow-sm border border-gray-100 flex items-center justify-between px-4 py-3 rounded-2xl mt-6">
            <div className="flex items-center gap-3">
              <img
                src={seller?.profilePhoto ?? "/placeholder-profile.png"}
                alt="foto perfil"
                className="rounded-full w-11 h-11 object-cover"
              />
              <div>
                <h3 className="font-medium text-sm">{seller?.userName}</h3>
                <p className="text-xs text-gray-400">Vendedor Premium • 98% positivas</p>
              </div>
            </div>
            <button 
              onClick={() => navigate(`/sellerProducts/${product?.userId}`)}
              className="border border-gray-300 text-sm px-4 py-1.5 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Ver Perfil
            </button>
          </div>
        </div>
      </section>

      {/* ── Divisor ── */}
      <div className="h-px w-11/12 mx-auto bg-gray-200 mt-10 mb-10" />

      {/* ── Seção de avaliações ── */}
      <section className="max-w-6xl mx-auto px-5 pb-16">

        {/* Cabeçalho avaliações */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-medium mb-1">Vozes da experiência</h2>
            <div className="flex items-center gap-2">
              {/* Estrelas */}
              <div className="flex text-yellow-500 text-lg">{"★".repeat(4)}☆</div>
              <span className="font-bold">4.8</span>
              <span className="text-sm text-gray-400">(124 avaliações)</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="border border-gray-300 text-sm px-4 py-2 rounded-full hover:bg-gray-50 cursor-pointer transition-colors">
              Mais recentes
            </button>
            <button className="bg-gray-900 text-white text-sm px-5 py-2 rounded-full hover:bg-gray-700 cursor-pointer transition-colors">
              Avaliar produto
            </button>
          </div>
        </div>

        {/* Cards de avaliação — 1 coluna mobile, 3 colunas desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { nome: "Alice Lourenço", texto: "Simplesmente transformador. A textura é como seda e o brilho que deixa na pele é instantâneo. Vale cada centavo pela qualidade.", data: "Há 2 dias", estrelas: 5 },
            { nome: "Beatriz Mendonça", texto: "O perfume é sutil e luxuoso. A embalagem é uma obra de arte no meu toucador. Minha pele parece mais descansada.", data: "Há 1 semana", estrelas: 5 },
            { nome: "Carla Paiva", texto: "Entrega rápida e produto original. Já é o meu terceiro frasco, não vivo sem no meu ritual noturno.", data: "Há 2 semanas", estrelas: 5 },
          ].map((review, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <div className="flex text-yellow-500 text-sm">{"★".repeat(review.estrelas)}</div>
                <span className="text-xs text-gray-400">{review.data}</span>
              </div>
              <p className="text-sm text-gray-600 italic leading-relaxed flex-1">
                "{review.texto}"
              </p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-xs font-bold text-yellow-700">
                  {review.nome.split(" ").map((n) => n[0]).join("")}
                </div>
                <span className="text-sm font-medium">{review.nome}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}