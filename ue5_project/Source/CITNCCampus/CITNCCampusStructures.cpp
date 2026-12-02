#include "CITNCCampusStructures.h"
#include "CITNCGate.h"
#include "Components/StaticMeshComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"

ACITNCBuildingBase::ACITNCBuildingBase()
{
    PrimaryActorTick.bCanEverTick = false;
    Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
    SetRootComponent(Root);

    static ConstructorHelpers::FObjectFinder<UStaticMesh> CubeFinder(TEXT("/Engine/BasicShapes/Cube.Cube"));
    static ConstructorHelpers::FObjectFinder<UStaticMesh> CylFinder(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
    if (CubeFinder.Succeeded()) CubeMesh = CubeFinder.Object;
    if (CylFinder.Succeeded()) CylinderMesh = CylFinder.Object;
}

UStaticMeshComponent* ACITNCBuildingBase::AddBlock(const FName& Name, FVector LocUU, FVector ScaleMeters, FLinearColor Color, FRotator Rot, bool bCylinder)
{
    UStaticMeshComponent* Comp = CreateDefaultSubobject<UStaticMeshComponent>(Name);
    Comp->SetupAttachment(Root);
    Comp->SetStaticMesh(bCylinder && CylinderMesh ? CylinderMesh : CubeMesh);
    Comp->SetRelativeLocation(LocUU);
    Comp->SetRelativeRotation(Rot);
    Comp->SetRelativeScale3D(ScaleMeters);
    if (UMaterialInstanceDynamic* Mat = Comp->CreateAndSetMaterialInstanceDynamic(0))
    {
        Mat->SetVectorParameterValue(TEXT("BaseColor"), Color);
    }
    return Comp;
}

ACITNCMainBuilding::ACITNCMainBuilding()
{
    const FLinearColor Cream(0.93f, 0.91f, 0.86f);
    const FLinearColor Teal(0.04f, 0.35f, 0.47f);
    const FLinearColor Glass(0.28f, 0.48f, 0.62f);
    const FLinearColor Plinth(0.25f, 0.28f, 0.34f);

    // Semi-underground B1 plinth (-295cm to +125cm)
    AddBlock(TEXT("B1_Main"), FVector(0, 200, -85), FVector(20.f, 48.f, 4.2f), Plinth);
    AddBlock(TEXT("B1_WestWing"), FVector(1300, -1550, -85), FVector(14.f, 13.f, 4.2f), Plinth);

    // 3 Above-ground floors (F1, F2, F3) with L-shaped projecting West Wing
    for (int32 f = 0; f < 3; ++f)
    {
        const float ZCenter = 125.f + 210.f + f * 420.f;
        AddBlock(*FString::Printf(TEXT("MainFloor_%d"), f + 1), FVector(0, 200, ZCenter), FVector(20.f, 48.f, 4.0f), Cream);
        AddBlock(*FString::Printf(TEXT("MainGlass_%d"), f + 1), FVector(995, 200, ZCenter), FVector(0.2f, 46.f, 2.8f), Glass);
        AddBlock(*FString::Printf(TEXT("WingFloor_%d"), f + 1), FVector(1300, -1550, ZCenter), FVector(14.f, 13.f, 4.0f), Cream);
    }

    // Signature CITNC Teal Fascia Banner between F1 and F2
    AddBlock(TEXT("CITNC_Banner"), FVector(1015, 840, 535), FVector(0.3f, 34.f, 1.4f), Teal);

    // Wide entrance steps
    AddBlock(TEXT("EntranceSteps"), FVector(1150, 400, 62), FVector(3.0f, 8.0f, 1.25f), Cream);
}

ACITNCHostelBuilding::ACITNCHostelBuilding()
{
    const FLinearColor Wall(0.90f, 0.87f, 0.81f);
    const FLinearColor Accent(0.76f, 0.42f, 0.25f);
    const FLinearColor Trim(0.96f, 0.95f, 0.92f);

    AddBlock(TEXT("Plinth"), FVector(0, 0, 25), FVector(11.8f, 18.8f, 0.5f), Trim);
    for (int32 f = 0; f < 4; ++f)
    {
        const float Z0 = 50.f + f * 340.f;
        AddBlock(*FString::Printf(TEXT("Floor_%d"), f + 1), FVector(-60, 0, Z0 + 170), FVector(9.4f, 18.f, 3.25f), Wall);
        AddBlock(*FString::Printf(TEXT("Balcony_%d"), f + 1), FVector(450, 0, Z0 + 12), FVector(2.0f, 18.f, 0.24f), Trim);
        AddBlock(*FString::Printf(TEXT("Rail_%d"), f + 1), FVector(540, 0, Z0 + 68), FVector(0.14f, 18.f, 0.95f), Accent);
    }
    AddBlock(TEXT("StairTower"), FVector(420, 0, 780), FVector(2.6f, 2.8f, 15.2f), Accent);
    AddBlock(TEXT("RoofCap"), FVector(-20, 0, 1430), FVector(11.5f, 18.5f, 0.45f), Trim);
}

ACITNCCanteenBuilding::ACITNCCanteenBuilding()
{
    const FLinearColor Cream(0.94f, 0.92f, 0.87f);
    const FLinearColor TileRed(0.70f, 0.29f, 0.19f);

    AddBlock(TEXT("FloorPad"), FVector(0, 0, 18), FVector(12.8f, 16.4f, 0.36f), Cream);
    AddBlock(TEXT("BackWall"), FVector(-510, 0, 225), FVector(0.3f, 15.f, 3.8f), Cream);
    // Sloped pitched roof (front & back slopes)
    AddBlock(TEXT("RoofFront"), FVector(320, 0, 540), FVector(7.8f, 17.4f, 0.22f), TileRed, FRotator(24.f, 0.f, 0.f));
    AddBlock(TEXT("RoofBack"), FVector(-320, 0, 540), FVector(7.8f, 17.4f, 0.22f), TileRed, FRotator(-24.f, 0.f, 0.f));
}

ACITNCShedBuilding::ACITNCShedBuilding()
{
    const FLinearColor Steel(0.38f, 0.44f, 0.52f);
    const FLinearColor Dark(0.14f, 0.16f, 0.20f);

    AddBlock(TEXT("Pad"), FVector(0, 0, 12), FVector(10.2f, 13.8f, 0.24f), Steel);
    AddBlock(TEXT("BackWall"), FVector(-460, 0, 225), FVector(0.15f, 13.f, 4.0f), Steel);
    AddBlock(TEXT("LeftWall"), FVector(0, -640, 225), FVector(9.5f, 0.15f, 4.0f), Steel);
    AddBlock(TEXT("RightWall"), FVector(0, 640, 225), FVector(9.5f, 0.15f, 4.0f), Steel);
    AddBlock(TEXT("SlopedRoof"), FVector(0, 0, 470), FVector(11.f, 14.4f, 0.2f), Dark, FRotator(8.f, 0.f, 0.f));
}

ACITNCGrassField::ACITNCGrassField()
{
    const FLinearColor Turf(0.24f, 0.56f, 0.24f);
    const FLinearColor White(0.98f, 0.98f, 0.98f);
    AddBlock(TEXT("Turf"), FVector(0, 0, 6), FVector(18.f, 26.f, 0.12f), Turf);
    AddBlock(TEXT("MidLine"), FVector(0, 0, 13), FVector(16.8f, 0.15f, 0.02f), White);
}

ACITNCRoadSegment::ACITNCRoadSegment()
{
    const FLinearColor Asphalt(0.20f, 0.25f, 0.33f);
    const FLinearColor White(0.95f, 0.95f, 0.95f);
    AddBlock(TEXT("Asphalt"), FVector(0, 0, 4), FVector(16.f, 8.f, 0.08f), Asphalt);
    AddBlock(TEXT("Dash1"), FVector(-400, 0, 9), FVector(2.f, 0.2f, 0.02f), White);
    AddBlock(TEXT("Dash2"), FVector(400, 0, 9), FVector(2.f, 0.2f, 0.02f), White);
}

ACITNCTree::ACITNCTree()
{
    const FLinearColor Bark(0.45f, 0.28f, 0.14f);
    const FLinearColor Leaf(0.20f, 0.46f, 0.22f);
    AddBlock(TEXT("Trunk"), FVector(0, 0, 130), FVector(0.6f, 0.6f, 2.6f), Bark, FRotator::ZeroRotator, true);
    AddBlock(TEXT("Crown"), FVector(0, 0, 380), FVector(3.2f, 3.2f, 3.2f), Leaf, FRotator::ZeroRotator, true);
}

ACITNCCampusSpawner::ACITNCCampusSpawner()
{
    PrimaryActorTick.bCanEverTick = false;
}

void ACITNCCampusSpawner::BeginPlay()
{
    Super::BeginPlay();
    UWorld* W = GetWorld();
    if (!W) return;

    // 1. Main CITNC Building (3 floors + B1)
    W->SpawnActor<ACITNCMainBuilding>(ACITNCMainBuilding::StaticClass(), FVector::ZeroVector, FRotator::ZeroRotator);

    // 2. Two Interactive Campus Gates (Gate 1 & Gate 2 along Z/X=5600 UU)
    if (ACITNCGate* Gate1 = W->SpawnActor<ACITNCGate>(ACITNCGate::StaticClass(), FVector(5600.f, -1200.f, 0.f), FRotator::ZeroRotator))
    {
        Gate1->GateLabel = TEXT("MAIN ENTRY GATE 1");
    }
    if (ACITNCGate* Gate2 = W->SpawnActor<ACITNCGate>(ACITNCGate::StaticClass(), FVector(5600.f, 2600.f, 0.f), FRotator::ZeroRotator))
    {
        Gate2->GateLabel = TEXT("BUS & EXIT GATE 2");
    }

    // 3. Additional Campus Buildings: 4F Hostel, Sloped Canteen, Shed, Grass Field
    W->SpawnActor<ACITNCHostelBuilding>(ACITNCHostelBuilding::StaticClass(), FVector(-600.f, 6800.f, 0.f), FRotator(0.f, 180.f, 0.f));
    W->SpawnActor<ACITNCCanteenBuilding>(ACITNCCanteenBuilding::StaticClass(), FVector(1400.f, -3400.f, 0.f), FRotator::ZeroRotator);
    W->SpawnActor<ACITNCShedBuilding>(ACITNCShedBuilding::StaticClass(), FVector(-1400.f, -3400.f, 0.f), FRotator::ZeroRotator);
    W->SpawnActor<ACITNCGrassField>(ACITNCGrassField::StaticClass(), FVector(2200.f, 7000.f, 0.f), FRotator::ZeroRotator);

    // 4. Approach Roads through Gate 1 & Gate 2 + Front Boulevard
    for (int32 i = -4; i <= 4; ++i)
    {
        W->SpawnActor<ACITNCRoadSegment>(ACITNCRoadSegment::StaticClass(), FVector(6800.f, i * 1600.f, 0.f), FRotator(0.f, 90.f, 0.f));
        W->SpawnActor<ACITNCRoadSegment>(ACITNCRoadSegment::StaticClass(), FVector(3400.f, i * 1600.f, 0.f), FRotator(0.f, 90.f, 0.f));
    }
    for (float x = 4200.f; x <= 6000.f; x += 1600.f)
    {
        W->SpawnActor<ACITNCRoadSegment>(ACITNCRoadSegment::StaticClass(), FVector(x, -1200.f, 0.f), FRotator::ZeroRotator);
        W->SpawnActor<ACITNCRoadSegment>(ACITNCRoadSegment::StaticClass(), FVector(x, 2600.f, 0.f), FRotator::ZeroRotator);
    }

    // 5. Campus Trees
    const TArray<FVector> TreeLocs = {
        FVector(1400, 2900, 0), FVector(2200, 3000, 0),
        FVector(4200, -1800, 0), FVector(4200, -600, 0),
        FVector(4200, 2000, 0), FVector(4200, 3200, 0)
    };
    for (const FVector& Loc : TreeLocs)
    {
        W->SpawnActor<ACITNCTree>(ACITNCTree::StaticClass(), Loc, FRotator::ZeroRotator);
    }
}
