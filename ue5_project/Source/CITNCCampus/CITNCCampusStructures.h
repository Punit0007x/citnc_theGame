#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "CITNCCampusStructures.generated.h"

UENUM(BlueprintType)
enum class ECITNCBuildType : uint8
{
    Road,
    Tree,
    GrassField,
    Shed,
    Hostel4Floor,
    CanteenSloped,
    Gate
};

UCLASS()
class CITNCCAMPUS_API ACITNCBuildingBase : public AActor
{
    GENERATED_BODY()
public:
    ACITNCBuildingBase();

protected:
    UPROPERTY(VisibleAnywhere)
    USceneComponent* Root;

    UStaticMesh* CubeMesh = nullptr;
    UStaticMesh* CylinderMesh = nullptr;

    UStaticMeshComponent* AddBlock(const FName& Name, FVector LocUU, FVector ScaleMeters, FLinearColor Color, FRotator Rot = FRotator::ZeroRotator, bool bCylinder = false);
};

UCLASS()
class CITNCCAMPUS_API ACITNCMainBuilding : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCMainBuilding();
};

UCLASS()
class CITNCCAMPUS_API ACITNCHostelBuilding : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCHostelBuilding();
};

UCLASS()
class CITNCCAMPUS_API ACITNCCanteenBuilding : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCCanteenBuilding();
};

UCLASS()
class CITNCCAMPUS_API ACITNCShedBuilding : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCShedBuilding();
};

UCLASS()
class CITNCCAMPUS_API ACITNCGrassField : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCGrassField();
};

UCLASS()
class CITNCCAMPUS_API ACITNCRoadSegment : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCRoadSegment();
};

UCLASS()
class CITNCCAMPUS_API ACITNCTree : public ACITNCBuildingBase
{
    GENERATED_BODY()
public:
    ACITNCTree();
};

UCLASS()
class CITNCCAMPUS_API ACITNCCampusSpawner : public AActor
{
    GENERATED_BODY()
public:
    ACITNCCampusSpawner();
protected:
    virtual void BeginPlay() override;
};
