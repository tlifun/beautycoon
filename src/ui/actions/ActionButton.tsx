interface ActionButtonProps {
  title: string;
  description: string;
  cost: string | null;
  enabled: boolean;
  onPress: () => void;
}

export function ActionButton({ title, description, cost, enabled, onPress }: ActionButtonProps) {
  return (
    <button type="button" class="action" disabled={!enabled} onClick={onPress}>
      <span class="action-title">{title}</span>
      <span class="action-desc">{description}</span>
      {cost !== null && (
        <span class="action-cost">
          <span class="coin small" aria-hidden="true" />
          {cost}
        </span>
      )}
    </button>
  );
}
