// Marketplace listing card. Same actions as ItemCard (message, mark sold, delete, report),
// with a clearer layout: photo or category tile, price, seller and age.
import { Link } from "react-router-dom";
import { ArrowLeftRight, CheckCircle, MessageCircle, Trash2 } from "lucide-react";
import FlagButton from "../FlagButton";
import { setItemStatus, deleteItem } from "../../services/itemService";
import { useUndoable } from "../../hooks/useUndoable";
import UndoNotice from "../UndoNotice";
import CategoryIcon from "./CategoryIcon";
import { initials, priceInfo, timeAgo } from "./marketMeta";

const press = "transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.97]";

function PriceTag({ item }) {
  const price = priceInfo(item);
  if (price.kind === "sell") {
    return <span className="shrink-0 text-base font-semibold text-gray-900">{price.label}</span>;
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
        price.kind === "free" ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-800"
      }`}
    >
      {price.kind === "swap" && <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />}
      {price.label}
    </span>
  );
}

function CategoryLabel({ item, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-gray-700 ${className}`}>
      <CategoryIcon category={item.category} className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
      {item.category}
    </span>
  );
}

function OwnerLabel({ className = "" }) {
  return (
    <span className={`rounded-full bg-gray-900/80 px-2.5 py-1 text-xs font-medium text-white ${className}`}>
      Your listing
    </span>
  );
}

export default function MarketItemCard({ item, currentUid }) {
  const isOwner = item.ownerId === currentUid;

  // "Sold" is final in the database, so the save waits a few seconds with an Undo button
  const sold = useUndoable(() => setItemStatus(item.id, "sold"), {
    onError: () => alert("Could not update this listing."),
  });

  async function handleDelete() {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await deleteItem(item.id);
    } catch (err) {
      console.error(err);
      alert("Could not delete this listing.");
    }
  }

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow duration-200 ease-out hover:shadow-[0_6px_20px_-8px_rgba(16,24,40,0.16)]">
      {sold.pending && <UndoNotice label="Marked as sold" onUndo={sold.undo} />}
      {item.imageUrl ? (
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
          <img src={item.imageUrl} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
          <CategoryLabel item={item} className="absolute left-3 top-3 shadow-sm" />
          {isOwner && <OwnerLabel className="absolute right-3 top-3" />}
        </div>
      ) : (
        // No photo: a compact header instead of a large empty box
        <div className="flex items-center justify-between gap-3 px-4 pt-4">
          <CategoryLabel item={item} className="border border-gray-200" />
          {isOwner && <OwnerLabel />}
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-semibold leading-snug text-gray-900">{item.title}</h3>
          <PriceTag item={item} />
        </div>

        <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <span
            aria-hidden="true"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-800"
          >
            {initials(item.ownerName)}
          </span>
          <span className="truncate">{item.ownerName}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{timeAgo(item.createdAt)}</span>
        </div>

        {item.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-600">{item.description}</p>
        )}

        <div className="mt-auto flex gap-2 pt-4">
          {isOwner ? (
            <>
              <button
                onClick={sold.start}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 ${press}`}
              >
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                Mark sold
              </button>
              <button
                onClick={handleDelete}
                aria-label="Delete listing"
                className={`rounded-lg border border-gray-300 px-3 text-gray-500 hover:bg-red-50 hover:text-red-600 ${press}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to={`/chat/${item.ownerId}?item=${item.id}`}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100 ${press}`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message seller
            </Link>
          )}
        </div>

        {!isOwner && (
          <FlagButton
            targetType="item"
            target={{ id: item.id, title: item.title, ownerId: item.ownerId }}
          />
        )}
      </div>
    </article>
  );
}
