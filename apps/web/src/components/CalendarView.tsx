import { useState } from "react";

import type {
  ChoreDefinition,
  ChoreInstance,
  TeamMember,
} from "@chores/shared";

import { useCalendarState } from "@/hooks/useCalendarState";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

import { ChoreDetailSheet } from "./ChoreDetailSheet";
import { ChoreModal } from "./ChoreModal";
import { EmptyState } from "./EmptyState";
import { FloatingActionButton } from "./FloatingActionButton";
import { Header } from "./Header";
import { MiniCalendar } from "./MiniCalendar";
import { MonthDayList } from "./MonthDayList";
import { MonthView } from "./MonthView";
import { TeamModal } from "./TeamModal";
import { WeekView } from "./WeekView";

type Sheet =
  | { type: "none" }
  | { type: "addChore" }
  | { type: "editChore"; definition: ChoreDefinition }
  | {
      type: "choreDetail";
      definition: ChoreDefinition;
      instance?: ChoreInstance;
      dueDate: string;
      instanceId: string;
    }
  | { type: "team" };

interface CalendarViewProps {
  definitions: ChoreDefinition[];
  instances: ChoreInstance[];
  members: TeamMember[];
  onAddDefinition: (def: Omit<ChoreDefinition, "id">) => void;
  onUpdateDefinition: (id: string, def: Omit<ChoreDefinition, "id">) => void;
  onRemoveDefinition: (id: string) => void;
  onAddMember: (name: string, color: string) => void;
  onRemoveMember: (id: string) => void;
  onMarkComplete: (
    instanceId: string,
    definitionId: string,
    dueDate: string,
    assigneeId?: string,
  ) => void;
  onMarkIncomplete: (
    instanceId: string,
    definitionId: string,
    dueDate: string,
    assigneeId?: string,
  ) => void;
  onReassign: (
    instanceId: string,
    definitionId: string,
    dueDate: string,
    assigneeId: string | undefined,
  ) => void;
  onRemoveInstancesForDefinition: (definitionId: string) => void;
}

export function CalendarView({
  definitions,
  instances,
  members,
  onAddDefinition,
  onUpdateDefinition,
  onRemoveDefinition,
  onAddMember,
  onRemoveMember,
  onMarkComplete,
  onMarkIncomplete,
  onReassign,
  onRemoveInstancesForDefinition,
}: CalendarViewProps) {
  const {
    selectedDate,
    selectedView,
    rangeStart,
    rangeEnd,
    headerLabel,
    goToPrev,
    goToNext,
    goToToday,
    setSelectedDate,
    setSelectedView,
  } = useCalendarState();
  const [sheet, setSheet] = useState<Sheet>({ type: "none" });

  useKeyboardShortcuts({
    onMonthView: () => setSelectedView("month"),
    onWeekView: () => setSelectedView("week"),
    onWorkWeekView: () => setSelectedView("workWeek"),
    onToday: goToToday,
  });

  return (
    <div className="flex flex-col h-screen">
      <Header
        headerLabel={headerLabel}
        selectedView={selectedView}
        onPrev={goToPrev}
        onNext={goToNext}
        onToday={goToToday}
        onViewChange={setSelectedView}
        onAddChore={() => setSheet({ type: "addChore" })}
        onManageTeam={() => setSheet({ type: "team" })}
      />

      {/* Mobile layout */}
      <div className="flex flex-col flex-1 overflow-hidden md:hidden">
        <MiniCalendar
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
          size="lg"
        />
        <MonthDayList
          currentMonth={selectedDate}
          selectedDate={selectedDate}
          choreInstances={instances}
          choreDefinitions={definitions}
          members={members}
          onChoreClick={({ definition, instance, dueDate, instanceId }) =>
            setSheet({
              type: "choreDetail",
              definition,
              instance,
              dueDate,
              instanceId,
            })
          }
          onDateSelect={setSelectedDate}
        />
        <FloatingActionButton
          onAddChore={() => setSheet({ type: "addChore" })}
          onAddTeamMember={() => setSheet({ type: "team" })}
        />
      </div>

      {/* Desktop layout */}
      <div className="hidden md:flex flex-row flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 shrink-0 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <MiniCalendar
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
          />
          <div className="px-3 pb-3">
            <button
              onClick={goToToday}
              className="w-full py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
            >
              Today
            </button>
          </div>
        </div>

        {/* Main content */}
        {definitions.length === 0 ? (
          <EmptyState onAddChore={() => setSheet({ type: "addChore" })} />
        ) : selectedView === "month" ? (
          <MonthView
            currentMonth={selectedDate}
            definitions={definitions}
            instances={instances}
            members={members}
            onChoreClick={({ definition, instance, dueDate, instanceId }) =>
              setSheet({
                type: "choreDetail",
                definition,
                instance,
                dueDate,
                instanceId,
              })
            }
            onDateSelect={setSelectedDate}
            onDateDoubleClick={(date) => {
              setSelectedDate(date);
              setSheet({ type: "addChore" });
            }}
          />
        ) : (
          <div className="flex-1 overflow-hidden">
            <WeekView
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              selectedDate={selectedDate}
              definitions={definitions}
              instances={instances}
              members={members}
              onChoreClick={({ definition, instance, dueDate, instanceId }) =>
                setSheet({
                  type: "choreDetail",
                  definition,
                  instance,
                  dueDate,
                  instanceId,
                })
              }
              onDateSelect={setSelectedDate}
              onTimeSlotDoubleClick={(date, _time) => {
                setSelectedDate(date);
                setSheet({ type: "addChore" });
              }}
            />
          </div>
        )}
      </div>

      {/* Add/Edit Chore Modal */}
      {(sheet.type === "addChore" || sheet.type === "editChore") && (
        <ChoreModal
          members={members}
          editingDef={sheet.type === "editChore" ? sheet.definition : undefined}
          onSave={(def) => {
            if (sheet.type === "editChore") {
              onUpdateDefinition(sheet.definition.id, def);
            } else {
              onAddDefinition(def);
            }
          }}
          onClose={() => setSheet({ type: "none" })}
          onDelete={
            sheet.type === "editChore"
              ? () => {
                  if (confirm("Delete this chore and all its data?")) {
                    onRemoveDefinition(sheet.definition.id);
                    onRemoveInstancesForDefinition(sheet.definition.id);
                    setSheet({ type: "none" });
                  }
                }
              : undefined
          }
        />
      )}

      {/* Chore Detail Sheet */}
      {sheet.type === "choreDetail" && (
        <ChoreDetailSheet
          definition={sheet.definition}
          instance={instances.find((i) => i.id === sheet.instanceId)}
          dueDate={sheet.dueDate}
          members={members}
          onMarkDone={() => {
            const assigneeId =
              instances.find((i) => i.id === sheet.instanceId)?.assigneeId ??
              sheet.definition.defaultAssigneeId;
            onMarkComplete(
              sheet.instanceId,
              sheet.definition.id,
              sheet.dueDate,
              assigneeId,
            );
          }}
          onMarkUndone={() => {
            const assigneeId =
              instances.find((i) => i.id === sheet.instanceId)?.assigneeId ??
              sheet.definition.defaultAssigneeId;
            onMarkIncomplete(
              sheet.instanceId,
              sheet.definition.id,
              sheet.dueDate,
              assigneeId,
            );
          }}
          onReassign={(assigneeId) => {
            onReassign(
              sheet.instanceId,
              sheet.definition.id,
              sheet.dueDate,
              assigneeId,
            );
          }}
          onEditChore={() =>
            setSheet({ type: "editChore", definition: sheet.definition })
          }
          onClose={() => setSheet({ type: "none" })}
        />
      )}

      {/* Team Modal */}
      {sheet.type === "team" && (
        <TeamModal
          members={members}
          definitions={definitions}
          onAddMember={onAddMember}
          onRemoveMember={onRemoveMember}
          onClose={() => setSheet({ type: "none" })}
        />
      )}
    </div>
  );
}
