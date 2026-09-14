import { useCallback, useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { FiChevronDown } from "react-icons/fi";
import { Header } from "../../components/Header";
import type { productProps } from "../home";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../contexts/authContext";

export interface ImageProps{
  imageUrl: string;
}

interface ReviewProps {
  id: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function Stars({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`flex ${className}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= value ? "text-yellow-500" : "text-gray-300"}>
          ★
        </span>
      ))}
    </div>
  );
}

export function ProductInfo() {
  const [ selectedImage, setSelectedImage ] = useState(0);
  const [ imagesUrl, setImagesUrl ] = useState<string[]>([]);
  const [ openAccordion, setOpenAccordion ] = useState<number | null>(null);
  const [ product, setProduct ] = useState<productProps>();
  const [ reviews, setReviews ] = useState<ReviewProps[]>([]);
  const [ showReviewForm, setShowReviewForm ] = useState(false);
  const [ selectedRating, setSelectedRating ] = useState(0);
  const [ hoverRating, setHoverRating ] = useState(0);
  const [ comment, setComment ] = useState("");
  const [ submitting, setSubmitting ] = useState(false);
  const [ deleting, setDeleting ] = useState(false);
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const myReview = reviews.find((review) => review.userId === user?.userId);

  const loadReviews = useCallback(async () => {
    const { data } = await api.get(`/product/${productId}/reviews`);
    setReviews(data);
  }, [productId]);

  useEffect(() => {
    async function loadProduct(){
      try {
        const response = await api.get(`/product/${productId}`);

        if (!response.data) {
          navigate("/");
          return;
        }

        setProduct(response.data);
        setImagesUrl(response.data.imagesData.map((img: ImageProps) => img.imageUrl) || []);
        await loadReviews();
      } catch (error) {
        console.error(error);
        navigate("/");
      }
    }

    loadProduct();
  }, [productId, loadReviews, navigate]);

  async function refreshProductAndReviews() {
    const productResponse = await api.get(`/product/${productId}`);
    setProduct(productResponse.data);
    setImagesUrl(productResponse.data.imagesData.map((img: ImageProps) => img.imageUrl) || []);
    await loadReviews();
  }

  function toggleReviewForm() {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (showReviewForm) {
      setShowReviewForm(false);
      return;
    }

    if (myReview) {
      setSelectedRating(myReview.rating);
      setComment(myReview.comment ?? "");
    } else {
      setSelectedRating(0);
      setComment("");
    }

    setHoverRating(0);
    setShowReviewForm(true);
  }

  async function handleSubmitReview() {
    if (selectedRating < 1 || selectedRating > 5) return;

    setSubmitting(true);
    try {
      await api.post(`/product/${productId}/reviews`, {
        rating: selectedRating,
        comment: comment.trim() || null,
      });

      await refreshProductAndReviews();
      setShowReviewForm(false);
      setSelectedRating(0);
      setComment("");
    } catch (error) {
      console.error(error);
      alert("Não foi possível salvar sua avaliação. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteReview() {
    setDeleting(true);
    try {
      await api.delete(`/product/${productId}/reviews`);
      await refreshProductAndReviews();
    } catch (error) {
      console.error(error);
      alert("Não foi possível remover sua avaliação. Tente novamente.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleContact() {
    try {
      const { data } = await api.get(`/product/${productId}/contact`);
      const phone = data?.telephone;

      if (phone) {
        const digits = String(phone).replace(/\D/g, "");
        window.open(`https://wa.me/${digits}`, "_blank");
      } else {
        alert("O vendedor ainda não cadastrou um telefone para contato.");
      }
    } catch {
      alert("Não foi possível carregar os dados de contato do vendedor.");
    }
  }

  const ratingCount = product?.ratingCount ?? 0;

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

          <Button
            className="w-full mb-6 bg-transparent border border-gray-300 text-gray-700 rounded-3xl py-3 hover:bg-gray-50"
            onClick={handleContact}
          >
            Entrar em contato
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
                {product?.availableQty}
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
              <Stars value={Math.round(product?.averageRating ?? 0)} className="text-lg" />
              <span className="font-bold">{product?.averageRating ?? 0}</span>
              <span className="text-sm text-gray-400">
                ({ratingCount} {ratingCount === 1 ? "avaliação" : "avaliações"})
              </span>
            </div>
          </div>
          <button
            onClick={toggleReviewForm}
            className="bg-gray-900 text-white text-sm px-5 py-2 rounded-full hover:bg-gray-700 cursor-pointer transition-colors"
          >
            {myReview ? "Editar avaliação" : "Avaliar produto"}
          </button>
        </div>

        {/* Formulário de avaliação */}
        {showReviewForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8">
            <h3 className="text-lg font-semibold mb-1">
              {myReview ? "Edite sua avaliação" : "Deixe sua avaliação"}
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Sua nota e comentário ajudam outros compradores.
            </p>

            <div className="flex gap-1 text-3xl mb-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedRating(i)}
                  onMouseEnter={() => setHoverRating(i)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110 cursor-pointer"
                >
                  <span className={i <= (hoverRating || selectedRating) ? "text-yellow-500" : "text-gray-300"}>
                    ★
                  </span>
                </button>
              ))}
            </div>
            {selectedRating === 0 && (
              <p className="text-xs text-red-400 mb-3">Selecione uma nota de 1 a 5 estrelas.</p>
            )}

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Conte como foi sua experiência com este produto (opcional)"
              className="w-full border border-gray-200 rounded-xl p-3 text-sm text-(--texts) focus:outline-none focus:border-yellow-600 resize-none mb-4"
              rows={4}
              maxLength={500}
            />

            <div className="flex gap-2">
              <Button
                className="text-sm"
                disabled={submitting || selectedRating === 0}
                onClick={handleSubmitReview}
              >
                {submitting ? "Salvando..." : myReview ? "Salvar alterações" : "Publicar avaliação"}
              </Button>
              <button
                onClick={() => setShowReviewForm(false)}
                className="text-sm border border-gray-300 px-4 py-2 rounded-full hover:bg-gray-50 cursor-pointer transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Cards de avaliação — 1 coluna mobile, 3 colunas desktop */}
        {reviews.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl">
            <p className="text-gray-400">Nenhuma avaliação ainda.</p>
            <p className="text-sm text-gray-400 mt-1">Seja o primeiro a avaliar este produto!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col gap-4 ${
                  review.userId === user?.userId ? "border-yellow-600" : "border-gray-100"
                }`}
              >
                <div className="flex justify-between items-center">
                  <Stars value={review.rating} className="text-sm" />
                  <span className="text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
                <p className="text-sm text-gray-600 italic leading-relaxed flex-1">
                  "{review.comment || "Avaliação sem comentário."}"
                </p>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-xs font-bold text-yellow-700 shrink-0">
                      {review.userName.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span className="text-sm font-medium truncate">{review.userName}</span>
                  </div>
                  {review.userId === user?.userId && (
                    <button
                      onClick={handleDeleteReview}
                      disabled={deleting}
                      className="text-xs text-red-500 hover:text-red-700 cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {deleting ? "Removendo..." : "Remover"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}