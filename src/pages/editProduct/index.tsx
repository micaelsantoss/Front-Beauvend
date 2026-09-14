import { useEffect, useState } from "react";
import { Button } from "../../components/Button";
import { Header } from "../../components/Header";
import { Input } from "../../components/Input";
import z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod"
import api from "../../services/api";
import { useNavigate, useParams } from "react-router-dom";
import { IoTrashBin } from "react-icons/io5";

const categories = ["Skincare", "Maquiagem", "Perfumes", "Cabelos", "Corpo", "Outros"];
const conditions = ["Novo", "Semi_novo", "Usado"];

const schema = z.object({
  name: z.string().nonempty("O nome do produto é obrigatório"),
  mark: z.string().nonempty("A marca do produto é obrigatória"),
  category: z.string().nonempty("A categoria do produto é obrigatória"),
  description: z.string().nonempty("A descrição do produto é obrigatória"),
  purchaseValue: z.string().nonempty("O preço de custo do produto é obrigatório"),
  saleValue: z.string().nonempty("O preço de venda do produto é obrigatório"),
  quantity: z.string().nonempty("A quantidade do produto é obrigatória"),
  condition: z.string().nonempty("A condição do produto é obrigatório"),
  composition: z.string()
});

type FormData = z.infer<typeof schema>;

interface ExistingImage {
  imageUrl: string;
  publicId: string;
}

type ImageSlot =
  | { type: "existing"; imageUrl: string; publicId: string }
  | { type: "new"; imageUrl: string; file: File }
  | { type: "empty" };

const TOTAL_SLOTS = 5;

function buildEmptySlots(): ImageSlot[] {
  return Array(TOTAL_SLOTS).fill({ type: "empty" });
}

export function EditProduct() {
  const [selectedCondition, setSelectedCondition] = useState("");
  const [slots, setSlots] = useState<ImageSlot[]>(buildEmptySlots());
  const [removedPublicIds, setRemovedPublicIds] = useState<string[]>([]);
  const [custo, setCusto] = useState("");
  const [venda, setVenda] = useState("");
  const [adType, setAdType] = useState("");
  const [loading, setLoading] = useState(false);
  const [productStatus, setProductStatus] = useState("");
  const navigate = useNavigate();
  const { productId } = useParams();

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onChange"
  });

  const margem =
    custo && venda && parseFloat(custo) > 0
      ? Math.round(((parseFloat(venda) - parseFloat(custo)) / parseFloat(custo)) * 100)
      : 0;

  useEffect(() => {
    async function loadProductData() {
      try {
        const { data } = await api.get(`/product/edit/${productId}`);
        
        reset({
          name: data.name,
          mark: data.mark,
          category: data.category,
          description: data.description,
          composition: data.composition ?? "",
          purchaseValue: String(data.purchaseValue),
          saleValue: String(data.saleValue),
          quantity: String(data.availableQty),
          condition: data.condition,
        });

        setProductStatus(data.status);
        setCusto(String(data.purchaseValue));
        setVenda(String(data.saleValue));
        setSelectedCondition(data.condition);

        const existingSlots: ImageSlot[] = (data.imagesData as ExistingImage[]).map((img) => ({
          type: "existing",
          imageUrl: img.imageUrl,
          publicId: img.publicId,
        }));

        const emptyCount = TOTAL_SLOTS - existingSlots.length;
        const emptySlots: ImageSlot[] = Array(emptyCount).fill({ type: "empty" });

        setSlots([...existingSlots, ...emptySlots]);
      } catch (error) {
        console.error(error);
        navigate("/");
      }
    }

    loadProductData();
  }, [productId]);

  function handleRemoveExisting(publicId: string) {
    setRemovedPublicIds((prev) => [...prev, publicId]);
    setSlots((prev) =>
      prev.map((slot) =>
        slot.type === "existing" && slot.publicId === publicId
          ? { type: "empty" }
          : slot
      )
    );
  }

  function handleRemoveNew(index: number) {
    setSlots((prev) =>
      prev.map((slot, i) => (i === index ? { type: "empty" } : slot))
    );
  }

  function handleImageUpload(index: number, file: File) {
    const url = URL.createObjectURL(file);
    setSlots((prev) =>
      prev.map((slot, i) =>
        i === index ? { type: "new", imageUrl: url, file } : slot
      )
    );
  }

  function handleDrop(index: number, e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleImageUpload(index, file);
  }

  async function onSubmit(data: FormData) {
    setLoading(true);

    const form = new globalThis.FormData();

    form.append(
      "data",
      new Blob(
        [JSON.stringify({
          name: data.name,
          mark: data.mark,
          category: data.category,
          description: data.description,
          composition: data.composition,
          purchaseValue: parseFloat(data.purchaseValue),
          saleValue: parseFloat(data.saleValue),
          quantity: parseInt(data.quantity),
          condition: data.condition,
          status: adType,
          removedImages: removedPublicIds, 
        })],
        { type: "application/json" }
      )
    );

    slots.forEach((slot) => {
      if (slot.type === "new") {
        form.append("newImages", slot.file);
      }
    });

    try {
      const response = await api.put(`/product/edit/${productId}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(response.data.message || "Produto atualizado com sucesso!");
      navigate("/");
    } catch (error) {
      alert("Erro ao atualizar produto.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function renderSlot(slot: ImageSlot, index: number, isMain: boolean) {
    const containerClass = isMain
      ? "block relative aspect-video rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-yellow-500 hover:bg-yellow-50 transition-all cursor-pointer overflow-hidden mb-3 md:h-250 h-100 lg:h-80 w-full"
      : "relative aspect-square rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-yellow-500 hover:bg-yellow-50 transition-all cursor-pointer overflow-hidden";

    const imageUrl = slot.type !== "empty" ? slot.imageUrl : null;

    return (
      <label
        key={index}
        className={containerClass}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDrop(index, e)}
      >
  
        {slot.type === "existing" && (
          <button
            type="button"
            className="absolute top-2 right-2 z-10 bg-white/80 rounded-full p-1 hover:bg-red-50 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              handleRemoveExisting(slot.publicId);
            }}
          >
            <IoTrashBin className="text-red-500 text-base" />
          </button>
        )}

        {slot.type === "new" && (
          <button
            type="button"
            className="absolute top-2 right-2 z-10 bg-white/80 rounded-full p-1 hover:bg-red-50 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              handleRemoveNew(index);
            }}
          >
            <IoTrashBin className="text-red-500 text-base" />
          </button>
        )}

        {imageUrl ? (
          <img
            src={imageUrl}
            className="w-full h-full object-cover"
            alt={isMain ? "Principal" : `Foto ${index + 1}`}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-gray-400">
            {isMain ? (
              <>
                <span className="text-2xl">📷</span>
                <span className="text-xs font-medium">Imagem Principal</span>
              </>
            ) : (
              <span className="text-xl font-light">+</span>
            )}
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleImageUpload(index, e.target.files[0])}
        />
      </label>
    );
  }

  return (
    <div className="min-h-screen bg-(--principal)">
      {loading && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white px-6 py-4 rounded-xl shadow-lg text-sm font-medium">
            Atualizando produto...
          </div>
        </div>
      )}

      <Header />

      <div className="max-w-6xl mx-auto px-5 py-10 mt-20">

        <div className="mb-10">
          <h1 className="text-4xl font-medium mb-2">Editar Produto</h1>
          <p className="text-gray-500 text-sm max-w-lg">
            Defina a essência do seu item. Preencha os detalhes com precisão para elevar
            a experiência de descoberta do seu cliente.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          <form
            id="product-form"
            className="flex-1 flex flex-col gap-10"
            onSubmit={handleSubmit(onSubmit)}
          >
            <section>
              <h2 className="text-xl font-medium mb-6">Identidade & Detalhes</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                    Nome do Produto
                  </label>
                  <Input type="text" placeholder="Ex: Sérum Revitalizante d'Or" name="name" error={errors.name?.message} register={register} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                    Marca
                  </label>
                  <Input type="text" placeholder="Ex: Dior, La Mer, Chanel..." name="mark" error={errors.mark?.message} register={register} />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                  Categoria
                </label>
                <select
                  className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-yellow-600 transition-colors appearance-none cursor-pointer"
                  {...register("category")}
                >
                  <option value="">Selecione uma categoria</option>
                  {categories.map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <span className="text-xs text-red-600">{errors.category.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                  Descrição Editorial
                </label>
                <div className="border border-gray-200 rounded-lg bg-white overflow-hidden focus-within:border-yellow-600 transition-colors">
                  <div className="flex gap-1 px-3 py-2 border-b border-gray-100">
                    {["B", "I", "≡"].map((f) => (
                      <button key={f} type="button" className="w-7 h-7 text-xs font-medium text-gray-500 rounded hover:bg-gray-100 transition-colors">{f}</button>
                    ))}
                  </div>
                  <textarea rows={5} placeholder="Narre a história e os benefícios deste produto..." className="w-full px-3 py-2.5 text-sm outline-none resize-y bg-transparent" {...register("description")} />
                </div>
                {errors.description && <span className="text-xs text-red-500">{errors.description.message}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">
                  Composição & Ingredientes
                </label>
                <textarea rows={3} placeholder="Liste os ativos principais..." className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-yellow-600 transition-colors resize-y" {...register("composition")} />
              </div>
            </section>

            <section>
              <h2 className="text-xl font-medium mb-6">Valores & Inventário</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">Custo (R$)</label>
                  <input
                    className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-yellow-600 transition-colors"
                    type="number" min="0" placeholder="0,00"
                    {...register("purchaseValue")}
                    onChange={(e) => {
                      register("purchaseValue").onChange(e);
                      setCusto(e.target.value);
                    }}
                  />
                  {errors.purchaseValue && <span className="text-xs text-red-500">{errors.purchaseValue.message}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">Venda (R$)</label>
                  <input
                    className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-yellow-600 transition-colors"
                    type="number" min="0" placeholder="0,00"
                    {...register("saleValue")}
                    onChange={(e) => {
                      register("saleValue").onChange(e);
                      setVenda(e.target.value);
                    }}
                  />
                  {errors.saleValue && <span className="text-xs text-red-600">{errors.saleValue.message}</span>}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">Margem</label>
                  <div className={`border rounded-lg px-3 py-2.5 text-sm font-medium text-center ${margem > 0 ? "border-yellow-200 bg-yellow-50 text-yellow-700" : margem < 0 ? "border-red-200 bg-red-50 text-red-600" : "border-gray-200 bg-gray-50 text-gray-400"}`}>
                    {margem}%
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">Quantidade</label>
                  <input
                    className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-yellow-600 transition-colors"
                    type="number" min="0" placeholder="0"
                    {...register("quantity")}
                  />
                  {errors.quantity && <span className="text-xs text-red-600">{errors.quantity.message}</span>}
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-medium mb-6">Logística & Estado</h2>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-medium">Condição</label>
                <div className="flex gap-2 flex-wrap">
                  {conditions.map((cond) => (
                    <button
                      type="button"
                      key={cond}
                      onClick={() => {
                        setSelectedCondition(cond);
                        setValue("condition", cond, { shouldValidate: true });
                      }}
                      className={`px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${selectedCondition === cond ? "bg-gray-900 text-white" : "border border-gray-200 text-gray-500 hover:border-gray-400"}`}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
                {errors.condition && <span className="text-xs text-red-600">{errors.condition.message}</span>}
              </div>
            </section>
          </form>

          <div className="w-full lg:w-72 xl:w-80 flex flex-col gap-6">

            <div className="bg-white border border-gray-200 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium text-sm">Galeria Visual</h3>
              </div>

              {renderSlot(slots[0], 0, true)}

              <div className="grid grid-cols-2 gap-2">
                {slots.slice(1).map((slot, i) => renderSlot(slot, i + 1, false))}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col gap-3">
              <Button
                type="submit"
                form="product-form"
                className="w-full"
                onClick={() => setAdType("PUBLISHED")}
              >
                {productStatus === "PUBLISHED" &&(
                  "Atualizar anúncio"
                )}

                {productStatus === "SKETCH" &&(
                  "Postar anúncio"
                )}
              </Button>

              <button
                type="button"
                className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                onClick={() => navigate("/")}
              >
                Cancelar Edição
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}