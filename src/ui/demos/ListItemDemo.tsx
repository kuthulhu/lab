import { useState } from "react";
import { Badge } from "../Badge";
import { Icon } from "../Icon";
import { ListItem, ListItemCard } from "../ListItem";
import { DemoGrid, DemoSection, DemoStack } from "./DemoLayout";

const ITEMS = [
  { id: "tokens", title: "Color tokens", description: "Light and dark surface ramps", info: "32 vars", icon: "palette" },
  { id: "type", title: "Typography", description: "Inter Tight headings & Inter body", info: "8 styles", icon: "text-aa" },
  { id: "motion", title: "Motion curves", description: "Easing and drawer transitions", info: "4 curves", icon: "sparkle" },
  { id: "archive", title: "Legacy icons", description: "Deprecated SVG sprite sheet", info: "Archived", icon: "archive", disabled: true },
];

export default function ListItemDemo() {
  const [activeId, setActiveId] = useState("tokens");
  const [activeCardId, setActiveCardId] = useState("tokens");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ tokens: true });

  function toggleOpen(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <DemoStack>
      <DemoSection title="Card variant">
        <DemoGrid columns={2}>
          {ITEMS.map((item) => (
            <ListItemCard
              key={item.id}
              title={item.title}
              description={item.description}
              info={item.info}
              active={activeCardId === item.id}
              disabled={item.disabled}
              leading={<Icon name={item.icon} size={24} />}
              onClick={() => setActiveCardId(item.id)}
            />
          ))}
        </DemoGrid>
      </DemoSection>

      <DemoSection title="Interactive list">
        <DemoGrid columns={1}>
          {ITEMS.map((item) => (
            <ListItem
              key={item.id}
              title={item.title}
              description={item.description}
              info={item.info}
              active={activeId === item.id}
              disabled={item.disabled}
              leading={<Icon name={item.icon} size={18} />}
              trailing={<Icon name="caret-right" size={16} />}
              onClick={() => setActiveId(item.id)}
            />
          ))}
        </DemoGrid>
      </DemoSection>

      <DemoSection title="Expandable rows">
        <DemoGrid columns={1}>
          {ITEMS.slice(0, 2).map((item) => (
            <ListItem
              key={item.id}
              expandable
              open={Boolean(openIds[item.id])}
              title={item.title}
              description={item.description}
              info={item.info}
              badge={<Badge color="success">Live</Badge>}
              leading={<Icon name={item.icon} size={18} />}
              trailing={<Icon name="caret-right" size={16} />}
              onClick={() => toggleOpen(item.id)}
            />
          ))}
        </DemoGrid>
      </DemoSection>

      <DemoSection title="Static rows">
        <DemoGrid columns={1}>
          <ListItem
            title="Production deployment"
            description="main · 2 minutes ago"
            leading={<Icon name="rocket-launch" size={18} />}
            trailing={<Badge color="success">Live</Badge>}
          />
          <ListItem
            title="Preview build"
            description="feat/components-nav · 14 minutes ago"
            leading={<Icon name="git-branch" size={18} />}
            trailing={<Badge color="info">Ready</Badge>}
          />
        </DemoGrid>
      </DemoSection>
    </DemoStack>
  );
}
