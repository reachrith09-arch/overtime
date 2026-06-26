import { getTaskTreeChildren, getTaskTreeRoots } from "@/utils/taskTree";
import type { Task } from "@/types";

const milestone: Task = {
  id: "ms1",
  projectId: "p1",
  milestoneId: "ms1",
  title: "Your to-do list",
  description: "",
  type: "milestone",
  priority: "high",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 0,
  status: "not_started",
  dependencies: [],
  tags: [],
  createdAt: "",
  updatedAt: "",
};

const subgoal: Task = {
  id: "sg1",
  projectId: "p1",
  milestoneId: "ms1",
  title: "Tasks you added",
  description: "",
  type: "subgoal",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 60,
  status: "not_started",
  dependencies: [],
  tags: [],
  createdAt: "",
  updatedAt: "",
};

const task: Task = {
  id: "t1",
  projectId: "p1",
  milestoneId: "ms1",
  parentTaskId: "sg1",
  title: "Met analysis",
  description: "",
  type: "task",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 45,
  status: "scheduled",
  dependencies: [],
  tags: [],
  createdAt: "",
  updatedAt: "",
};

describe("taskTree", () => {
  it("finds milestone roots and links subgoals by milestoneId", () => {
    const all = [milestone, subgoal, task];
    const roots = getTaskTreeRoots(all);
    expect(roots).toHaveLength(1);
    expect(roots[0]?.id).toBe("ms1");
    const children = getTaskTreeChildren(all, milestone);
    expect(children.map((c) => c.id)).toContain("sg1");
    const steps = getTaskTreeChildren(all, subgoal);
    expect(steps.map((c) => c.id)).toContain("t1");
  });
});
