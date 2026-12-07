import { Badge, type BadgeColor } from "../Badge";
import { Icon } from "../Icon";
import { DemoRow, DemoSection, DemoStack } from "./DemoLayout";

const PRIMARY_COLORS: { label: string; color: BadgeColor }[] = [
  { label: "Default", color: "default" },
  { label: "Tinted", color: "tinted" },
  { label: "Destructive", color: "destructive" },
  { label: "Outline", color: "outline" },
];

const SECONDARY_COLORS: { label: string; color: BadgeColor }[] = [
  { label: "Accent", color: "accent" },
  { label: "Success", color: "success" },
  { label: "Warning", color: "warning" },
  { label: "Info", color: "info" },
];

export default function BadgeDemo() {
  return (
    <DemoStack>
      <DemoSection title="Default">
        <DemoRow>
          {PRIMARY_COLORS.map(({ label, color }) => (
            <Badge key={label} variant="primary" color={color} size="default">
              {label}
            </Badge>
          ))}
        </DemoRow>
        <DemoRow>
          {SECONDARY_COLORS.map(({ label, color }) => (
            <Badge key={label} variant="secondary" color={color} size="default">
              {label}
            </Badge>
          ))}
        </DemoRow>
      </DemoSection>

      <DemoSection title="Large">
        <DemoRow>
          {PRIMARY_COLORS.map(({ label, color }) => (
            <Badge key={label} variant="primary" color={color} size="large">
              {label}
            </Badge>
          ))}
        </DemoRow>
        <DemoRow>
          {SECONDARY_COLORS.map(({ label, color }) => (
            <Badge key={label} variant="secondary" color={color} size="large">
              {label}
            </Badge>
          ))}
        </DemoRow>
      </DemoSection>

      <DemoSection title="With icons">
        <DemoRow>
          <Badge color="default" size="default" leadingIcon={<Icon name="bookmark-simple" size={14} />}>
            Default
          </Badge>
          <Badge color="default" size="large" trailingIcon={<Icon name="arrow-up-right" size={16} />}>
            Large
          </Badge>
          <Badge
            color="success"
            size="default"
            leadingIcon={<Icon name="check-circle" weight="fill" size={14} />}
          >
            Verified
          </Badge>
          <Badge color="outline" size="large" trailingIcon={<Icon name="arrow-up-right" size={16} />}>
            v2.4
          </Badge>
        </DemoRow>
      </DemoSection>
    </DemoStack>
  );
}
