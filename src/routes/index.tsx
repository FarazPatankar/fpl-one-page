import { Deadline } from "@/components/items/Deadline";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: App,
});

function App() {
  return (
    <div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Deadline />
      </div>
    </div>
  );
}
