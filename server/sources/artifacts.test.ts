import { describe, expect, it } from "vitest";
import { artifactFromResult, mergeArtifact } from "./artifacts";

const published = (extra: Record<string, unknown> = {}) => [
  {
    type: "text",
    text: JSON.stringify({
      slug: "abc-1",
      title: "Coerência da tela de pedido",
      url: "https://claude.ai/artifact/BoazJ6Tz",
      read: "owner",
      updated_at: "2026-12-11T02:52:31Z",
      version: "v1",
      ...extra,
    }),
  },
  {
    type: "text",
    text: "Once this session’s watch on this artifact connects, …",
  },
];

describe("artefatos publicados", () => {
  it("lê o resultado de uma publicação", () => {
    expect(
      artifactFromResult(
        "mcp__claude-artifacts__publish_files",
        published(),
        5,
      ),
    ).toEqual({
      id: "abc-1",
      title: "Coerência da tela de pedido",
      url: "https://claude.ai/artifact/BoazJ6Tz",
      shared: false,
      at: Date.parse("2026-12-11T02:52:31Z"),
      version: "v1",
    });
  });

  it("marca como compartilhado quando não é só do dono", () => {
    expect(
      artifactFromResult(
        "mcp__claude-artifacts__publish_version",
        published({ read: "org" }),
        5,
      )?.shared,
    ).toBe(true);
  });

  it("ignora outras ferramentas e URLs que não são de artefato", () => {
    expect(
      artifactFromResult(
        "mcp__claude-artifacts__list_artifacts",
        published(),
        5,
      ),
    ).toBeUndefined();
    expect(artifactFromResult("Bash", published(), 5)).toBeUndefined();
    expect(
      artifactFromResult(
        "Artifact",
        published({ url: "https://evil.example/artifact/x" }),
        5,
      ),
    ).toBeUndefined();
    expect(artifactFromResult("Artifact", "sem json", 5)).toBeUndefined();
  });

  it("o mesmo artefato publicado de novo é um item só, o mais recente na frente, sem perder o título", () => {
    const a = artifactFromResult("Artifact", published(), 1)!;
    const b = {
      ...artifactFromResult(
        "Artifact",
        published({ slug: "xyz", url: "https://claude.ai/artifact/Other" }),
        2,
      )!,
      at: 2,
    };
    const again = { ...a, title: "", version: "v2", at: 3 };
    const list = mergeArtifact(mergeArtifact(mergeArtifact([], a), b), again);
    expect(list.map((x) => x.id)).toEqual(["abc-1", "xyz"]);
    expect(list[0]).toMatchObject({
      title: "Coerência da tela de pedido",
      version: "v2",
    });
  });
});
